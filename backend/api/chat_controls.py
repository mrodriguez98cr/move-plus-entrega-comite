from datetime import timedelta
from io import BytesIO
from ipaddress import ip_address
from math import ceil
from uuid import UUID, uuid4

from django.conf import settings
from django.db import transaction
from django.db.models import F
from django.utils import timezone
from django.utils.crypto import salted_hmac
from rest_framework import serializers
from rest_framework.exceptions import APIException, Throttled
from rest_framework.parsers import JSONParser

from .models import ChatSession, ChatUsageWindow


MAX_BODY_BYTES = 16_384
MAX_QUESTION_CHARS = 1_500
MAX_DOCUMENT_CONTEXT_CHARS = 12_000
SESSION_TTL = timedelta(hours=1)


class ChatBodyTooLarge(APIException):
    status_code = 413
    default_detail = "La solicitud del chat es demasiado grande."


class ChatJSONParser(JSONParser):
    def parse(self, stream, media_type=None, parser_context=None):
        body = stream.read(MAX_BODY_BYTES + 1)
        if len(body) > MAX_BODY_BYTES:
            raise ChatBodyTooLarge()
        return super().parse(BytesIO(body), media_type, parser_context)


class ChatTextField(serializers.CharField):
    def to_internal_value(self, data):
        if not isinstance(data, str) or "\x00" in data:
            self.fail("invalid")
        try:
            data.encode("utf-8")
        except UnicodeEncodeError:
            self.fail("invalid")
        return super().to_internal_value(data)


class QuizInput(serializers.Serializer):
    pregunta = ChatTextField(max_length=MAX_QUESTION_CHARS)
    respuesta_correcta = ChatTextField(max_length=MAX_QUESTION_CHARS)


class ChatInput(serializers.Serializer):
    question = ChatTextField(max_length=MAX_QUESTION_CHARS, trim_whitespace=False)
    conversation_id = ChatTextField(max_length=128, required=False)
    mode = serializers.ChoiceField(
        choices=("normal", "quiz_pregunta", "quiz_respuesta"), default="normal",
    )
    quiz = QuizInput(required=False)

    def validate_question(self, value):
        if not value.strip():
            raise serializers.ValidationError("Escribe una pregunta válida.")
        return value.strip()

    def validate(self, data):
        if data["mode"] == "quiz_respuesta" and "quiz" not in data:
            raise serializers.ValidationError({"quiz": "Faltan los datos de la pregunta de práctica."})
        return data


def client_address(meta):
    address = meta.get("REMOTE_ADDR", "")
    hops = settings.CHAT_TRUSTED_PROXY_HOPS
    if hops > 0:
        forwarded = meta.get("HTTP_X_FORWARDED_FOR", "").split(",")
        if len(forwarded) >= hops:
            try:
                return str(ip_address(forwarded[-hops].strip()))
            except ValueError:
                pass
    try:
        return str(ip_address(address))
    except ValueError:
        return "unknown"


def reserve_chat_request(meta):
    """Reserve one request atomically across workers before contacting OpenAI."""
    now = timezone.now()
    minute = now.replace(second=0, microsecond=0)
    day = now.replace(hour=0, minute=0, second=0, microsecond=0)
    day_end = day + timedelta(days=1)
    address_digest = salted_hmac("moveplus.chat.rate", client_address(meta)).hexdigest()
    windows = (
        (f"ip:{address_digest}:{int(minute.timestamp())}", minute + timedelta(minutes=1),
         settings.CHAT_REQUESTS_PER_MINUTE, "Enviaste muchas consultas en poco tiempo."),
        (f"ip-day:{address_digest}:{day.date()}", day_end,
         settings.CHAT_DAILY_REQUESTS_PER_IP, "Esta conexión alcanzó su cuota diaria."),
        (f"daily:{day.date()}", day_end,
         settings.CHAT_DAILY_REQUEST_LIMIT, "El asistente alcanzó su cuota diaria."),
    )
    with transaction.atomic():
        for key, end, limit, message in windows:
            ChatUsageWindow.objects.get_or_create(key=key, defaults={"expires_at": end})
            admitted = ChatUsageWindow.objects.filter(key=key, count__lt=limit).update(count=F("count") + 1)
            if not admitted:
                raise Throttled(wait=ceil((end - now).total_seconds()), detail=message)
    ChatUsageWindow.objects.filter(expires_at__lte=now).delete()
    ChatSession.objects.filter(expires_at__lte=now).delete()


def load_chat_session(conversation_id):
    try:
        session_id = UUID(conversation_id) if conversation_id else None
    except ValueError:
        return None, {}
    if session_id:
        state = ChatSession.objects.filter(
            pk=session_id, expires_at__gt=timezone.now(),
        ).values_list("state", flat=True).first()
        if state is not None:
            return session_id, state
    return None, {}


def save_chat_session(session_id, context_update=None, turn=None):
    now = timezone.now()
    with transaction.atomic():
        session = ChatSession.objects.select_for_update().filter(pk=session_id).first() if session_id else None
        if session is None or session.expires_at <= now:
            session = ChatSession(id=uuid4())
        if context_update:
            session.state.update(context_update)
        if turn:
            session.state["mensajes"] = (session.state.get("mensajes", []) + [turn])[-3:]
        session.expires_at = now + SESSION_TTL
        session.save()
    return str(session.id)
