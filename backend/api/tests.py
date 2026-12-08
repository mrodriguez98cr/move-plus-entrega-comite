from datetime import timedelta
from types import SimpleNamespace
from unittest.mock import patch

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from .chat_controls import MAX_BODY_BYTES, MAX_DOCUMENT_CONTEXT_CHARS, MAX_QUESTION_CHARS
from .models import ChatSession, ChatUsageWindow, Tarjeta, Tema


def tema_payload(titulo="Tema de prueba"):
    return {"titulo": titulo, "descripcion": "Descripción funcional", "imagen": "https://example.com/tema.jpg", "introduccion": "Introducción", "fotos": [], "videos": [], "archivos": []}


def tarjeta_payload(tema_id, titulo="Tarjeta de prueba"):
    return {"tema": tema_id, "titulo": titulo, "descripcion": "Descripción corta", "imagen": "https://example.com/tarjeta.jpg", "contenido_completo": "Contenido detallado", "imagenes_adicionales": [], "videos": ["https://youtu.be/dQw4w9WgXcQ"], "archivos": []}


class AuthFunctionalTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="editor", email="editor@example.com", password="ClaveSegura123!")

    def test_login_returns_tokens_and_user(self):
        response = self.client.post("/api/auth/login/", {"username": "editor", "password": "ClaveSegura123!"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data); self.assertIn("refresh", response.data)
        self.assertEqual(response.data["user"]["username"], "editor")

    def test_login_rejects_invalid_credentials(self):
        response = self.client.post("/api/auth/login/", {"username": "editor", "password": "incorrecta"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_me_requires_authentication(self):
        self.assertEqual(self.client.get("/api/auth/me/").status_code, status.HTTP_401_UNAUTHORIZED)
        self.client.force_authenticate(self.user)
        self.assertEqual(self.client.get("/api/auth/me/").data["email"], "editor@example.com")

    def test_logout_is_idempotent(self):
        self.assertEqual(self.client.post("/api/auth/logout/", {"refresh": "invalido"}, format="json").status_code, 200)


class ContentFunctionalTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="editor", password="ClaveSegura123!")
        self.tema = Tema.objects.create(**tema_payload("Tema uno"))

    def test_public_can_list_and_retrieve_temas(self):
        self.assertEqual(self.client.get("/api/temas/").status_code, 200)
        response = self.client.get(f"/api/temas/{self.tema.id}/")
        self.assertEqual(response.status_code, 200); self.assertEqual(response.data["ruta"], self.tema.ruta)

    def test_anonymous_cannot_write_tema(self):
        self.assertEqual(self.client.post("/api/temas/", tema_payload(), format="json").status_code, 401)
        self.assertEqual(self.client.patch(f"/api/temas/{self.tema.id}/", {"titulo": "Cambio"}, format="json").status_code, 401)
        self.assertEqual(self.client.delete(f"/api/temas/{self.tema.id}/").status_code, 401)

    def test_authenticated_crud_tema(self):
        self.client.force_authenticate(self.user)
        created = self.client.post("/api/temas/", tema_payload("Tema nuevo"), format="json")
        self.assertEqual(created.status_code, 201)
        updated = self.client.patch(f"/api/temas/{created.data['id']}/", {"titulo": "Tema actualizado"}, format="json")
        self.assertEqual(updated.data["titulo"], "Tema actualizado")
        self.assertEqual(self.client.delete(f"/api/temas/{created.data['id']}/").status_code, 204)

    def test_tema_route_is_generated_and_not_client_controlled(self):
        self.client.force_authenticate(self.user); payload = tema_payload("Ruta segura"); payload["ruta"] = "controlada"
        response = self.client.post("/api/temas/", payload, format="json")
        self.assertEqual(response.status_code, 201); self.assertNotEqual(response.data["ruta"], "controlada")

    def test_reorder_temas_requires_complete_list(self):
        segundo = Tema.objects.create(**tema_payload("Tema dos")); self.client.force_authenticate(self.user)
        self.assertEqual(self.client.post("/api/temas/ordenar/", {"ids": [self.tema.id]}, format="json").status_code, 400)
        self.assertEqual(self.client.post("/api/temas/ordenar/", {"ids": [segundo.id, self.tema.id]}, format="json").status_code, 200)
        self.tema.refresh_from_db(); segundo.refresh_from_db(); self.assertLess(segundo.orden, self.tema.orden)

    def test_tarjeta_crud_and_public_listing(self):
        self.client.force_authenticate(self.user)
        created = self.client.post("/api/tarjetas/", tarjeta_payload(self.tema.id), format="json")
        self.assertEqual(created.status_code, 201); tarjeta_id = created.data["id"]
        self.client.force_authenticate(user=None)
        listing = self.client.get(f"/api/temas/{self.tema.id}/tarjetas/")
        self.assertEqual(listing.status_code, 200); self.assertEqual(listing.data[0]["id"], tarjeta_id)
        self.client.force_authenticate(self.user)
        self.assertEqual(self.client.patch(f"/api/tarjetas/{tarjeta_id}/", {"titulo": "Actualizada"}, format="json").status_code, 200)
        self.assertEqual(self.client.delete(f"/api/tarjetas/{tarjeta_id}/").status_code, 204)

    def test_reorder_tarjetas(self):
        first_data = tarjeta_payload(self.tema.id, "Primera"); first_data["tema_id"] = first_data.pop("tema")
        second_data = tarjeta_payload(self.tema.id, "Segunda"); second_data["tema_id"] = second_data.pop("tema")
        first = Tarjeta.objects.create(**first_data); second = Tarjeta.objects.create(**second_data)
        self.client.force_authenticate(self.user)
        response = self.client.post(f"/api/temas/{self.tema.id}/ordenar_tarjetas/", {"ids": [second.id, first.id]}, format="json")
        self.assertEqual(response.status_code, 200); first.refresh_from_db(); second.refresh_from_db(); self.assertLess(second.orden, first.orden)

    @override_settings(CLOUDINARY_URL="")
    def test_pdf_upload_validates_extension(self):
        self.client.force_authenticate(self.user)
        invalid = SimpleUploadedFile("notas.txt", b"contenido", content_type="text/plain")
        self.assertEqual(self.client.post(f"/api/temas/{self.tema.id}/upload_pdf/", {"pdf": invalid}).status_code, 400)

    def test_image_upload_requires_authentication(self):
        image = SimpleUploadedFile("foto.jpg", b"contenido", content_type="image/jpeg")
        self.assertEqual(self.client.post("/api/uploads/images/", {"image": image}).status_code, 401)


class UserAdministrationFunctionalTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(username="admin", password="AdminSegura123!", is_staff=True)
        self.regular = User.objects.create_user(username="regular", password="Regular123!")

    def test_regular_user_cannot_manage_users(self):
        self.client.force_authenticate(self.regular)
        self.assertEqual(self.client.get("/api/auth/usuarios/").status_code, 403)
        self.assertEqual(self.client.post("/api/auth/register/", {"username": "nuevo", "email": "n@example.com", "password": "NuevaClave123!"}, format="json").status_code, 403)

    def test_admin_can_create_update_and_delete_user(self):
        self.client.force_authenticate(self.admin)
        created = self.client.post("/api/auth/register/", {"username": "nuevo", "email": "nuevo@example.com", "password": "NuevaClave123!"}, format="json")
        self.assertEqual(created.status_code, 201); user_id = created.data["id"]
        updated = self.client.patch(f"/api/auth/usuarios/{user_id}/", {"first_name": "Nombre", "is_active": False}, format="json")
        self.assertEqual(updated.status_code, 200); self.assertFalse(updated.data["is_active"])
        self.assertEqual(self.client.delete(f"/api/auth/usuarios/{user_id}/delete/").status_code, 200)

    def test_admin_cannot_delete_self(self):
        self.client.force_authenticate(self.admin)
        self.assertEqual(self.client.delete(f"/api/auth/usuarios/{self.admin.id}/delete/").status_code, 400)


class ChatFunctionalTests(APITestCase):
    @patch("api.views.embedding", None)
    @patch("api.views.client", None)
    def test_chat_without_openai_returns_503(self):
        response = self.client.post("/api/chat/", {"question": "¿Qué es MOVE+?"}, format="json")
        self.assertEqual(response.status_code, 503)
        self.assertNotIn("OPENAI_API_KEY", response.data["answer"])


@override_settings(
    CHAT_REQUESTS_PER_MINUTE=8, CHAT_DAILY_REQUEST_LIMIT=10_000,
    CHAT_DAILY_REQUESTS_PER_IP=500, CHAT_TRUSTED_PROXY_HOPS=0,
)
class ChatSecurityTests(APITestCase):
    def setUp(self):
        self.embedding = self.enterContext(patch("api.views.embedding"))
        self.provider = self.enterContext(patch("api.views.client"))
        self.retrieval = self.enterContext(patch("api.views.FragmentoRAG.objects"))
        self.results = self.retrieval.select_related.return_value.annotate.return_value.order_by.return_value
        self.results.__getitem__.return_value = []
        self.provider.responses.create.return_value.output_text = "Respuesta de prueba."
        self.now = timezone.now().replace(hour=12, minute=0, second=5, microsecond=0)
        self.clock = self.enterContext(patch("api.chat_controls.timezone.now", return_value=self.now))

    def chat(self, payload=None, ip="192.0.2.1", **headers):
        if payload is None:
            payload = {"question": "¿Cuáles son los principios del DUA?"}
        return self.client.post("/api/chat/", payload, format="json", REMOTE_ADDR=ip, **headers)

    def test_invalid_payloads_stop_before_openai(self):
        invalid = [
            {}, [], {"question": ""}, {"question": "  "}, {"question": 42},
            {"question": "a" * (MAX_QUESTION_CHARS + 1)},
            {"question": "DUA", "conversation_id": {}},
            {"question": "DUA", "mode": "otro"},
            {"question": "DUA", "mode": "quiz_respuesta"},
            {"question": "DUA", "mode": "quiz_respuesta", "quiz": {"pregunta": []}},
        ]
        for payload in invalid:
            with self.subTest(payload=str(payload)[:150]):
                self.assertEqual(self.chat(payload).status_code, 400)
        raw = self.client.post("/api/chat/", "{", content_type="application/json")
        self.assertEqual(raw.status_code, 400)
        self.assertEqual(self.chat({"question": "a" * MAX_BODY_BYTES}).status_code, 413)
        self.embedding.embed_query.assert_not_called()
        self.provider.responses.create.assert_not_called()
        self.assertFalse(ChatUsageWindow.objects.exists())

    def test_ninth_request_is_throttled_until_next_minute(self):
        for _ in range(8):
            self.assertEqual(self.chat().status_code, 200)
        blocked = self.chat(HTTP_X_FORWARDED_FOR="192.0.2.99")
        self.assertEqual(blocked.status_code, 429)
        self.assertEqual(blocked["Retry-After"], "55")
        self.assertEqual(self.embedding.embed_query.call_count, 8)
        self.assertEqual(self.chat(ip="192.0.2.2").status_code, 200)
        self.clock.return_value += timedelta(minutes=1)
        self.assertEqual(self.chat().status_code, 200)

    @override_settings(CHAT_TRUSTED_PROXY_HOPS=1, CHAT_REQUESTS_PER_MINUTE=1)
    def test_configured_proxy_uses_the_trusted_end_of_the_chain(self):
        self.assertEqual(self.chat(HTTP_X_FORWARDED_FOR="192.0.2.2").status_code, 200)
        self.assertEqual(self.chat(HTTP_X_FORWARDED_FOR="192.0.2.3, 192.0.2.2").status_code, 429)
        self.assertEqual(self.chat(HTTP_X_FORWARDED_FOR="192.0.2.3").status_code, 200)

    def test_daily_quota_blocks_paid_calls_from_distinct_ips(self):
        self.assertEqual(self.chat().status_code, 200)
        daily = ChatUsageWindow.objects.filter(key__startswith="daily:")
        daily.update(count=9_999)
        self.assertEqual(self.chat(ip="192.0.2.2").status_code, 200)
        self.assertEqual(daily.get().count, 10_000)
        blocked = self.chat(ip="192.0.2.3")
        self.assertEqual(blocked.status_code, 429)
        self.assertIn("cuota diaria", blocked.data["detail"])
        self.assertEqual(self.embedding.embed_query.call_count, 2)
        self.provider.responses.create.assert_not_called()
        self.assertEqual(ChatUsageWindow.objects.filter(key__startswith="ip:").count(), 2)
        self.assertEqual(ChatUsageWindow.objects.filter(key__startswith="ip-day:").count(), 2)
        self.clock.return_value += timedelta(days=1)
        self.assertEqual(self.chat(ip="192.0.2.3").status_code, 200)

    def test_ip_daily_quota_blocks_request_501_and_allows_other_ips(self):
        self.assertEqual(self.chat().status_code, 200)
        ip_daily = ChatUsageWindow.objects.filter(key__startswith="ip-day:")
        ip_daily.update(count=499)
        self.assertEqual(self.chat().status_code, 200)
        self.assertEqual(ip_daily.get().count, 500)

        self.clock.return_value += timedelta(minutes=1)
        blocked = self.chat()
        self.assertEqual(blocked.status_code, 429)
        self.assertIn("Esta conexión", blocked.data["detail"])
        self.assertEqual(self.embedding.embed_query.call_count, 2)
        self.assertEqual(self.chat(ip="192.0.2.2").status_code, 200)

        self.clock.return_value += timedelta(days=1)
        self.assertEqual(self.chat().status_code, 200)

    def test_active_session_refreshes_and_expires_after_one_hour_idle(self):
        first = self.chat().data["conversation_id"]
        self.clock.return_value += timedelta(minutes=59)
        follow_up = {"question": "¿Cómo lo aplico?", "conversation_id": first}
        self.assertEqual(self.chat(follow_up).data["conversation_id"], first)
        self.assertIn("principios del DUA", self.embedding.embed_query.call_args.args[0])
        self.assertEqual(ChatSession.objects.get(pk=first).expires_at, self.clock.return_value + timedelta(hours=1))
        self.clock.return_value += timedelta(hours=1)
        response = self.chat(follow_up)
        self.assertNotEqual(response.data["conversation_id"], first)
        self.assertEqual(self.embedding.embed_query.call_args.args[0], follow_up["question"])
        self.assertFalse(ChatSession.objects.filter(pk=first).exists())

    def test_day_old_sessions_are_purged_and_missing_ids_are_independent(self):
        first = self.chat().data["conversation_id"]
        second = self.chat().data["conversation_id"]
        self.assertNotEqual(first, second)
        self.assertNotIn("Contexto previo", self.embedding.embed_query.call_args.args[0])
        self.clock.return_value += timedelta(days=1, minutes=5)
        response = self.chat({"question": "¿Cómo lo aplico?", "conversation_id": first})
        self.assertNotIn(response.data["conversation_id"], (first, second))
        self.assertNotIn("Contexto previo", self.embedding.embed_query.call_args.args[0])
        self.assertEqual(ChatSession.objects.count(), 1)

    def test_rag_and_quiz_bound_calls_and_preserve_the_response_contract(self):
        first_doc = SimpleNamespace(nombre_archivo="DUA.pdf", tema_id=3)
        unused_doc = SimpleNamespace(nombre_archivo="Fuera.pdf", tema_id=3)
        self.results.__getitem__.return_value = [
            SimpleNamespace(contenido="X" * 15_000, documento=first_doc, pagina=1, distancia=0.0),
            SimpleNamespace(contenido="Otro fragmento", documento=unused_doc, pagina=2, distancia=0.0),
        ]
        answer = self.chat()
        self.assertEqual(answer.status_code, 200)
        self.assertEqual(len(answer.data["sources"]), 1)
        self.assertIn("DUA.pdf", answer.data["sources"][0])
        call = self.provider.responses.create.call_args.kwargs
        self.assertLessEqual(call["input"].count("X"), MAX_DOCUMENT_CONTEXT_CHARS)
        self.assertNotIn("Fuera.pdf", call["input"])
        self.assertEqual(call["max_output_tokens"], 800)
        self.assertIs(call["store"], False)

        self.results.__getitem__.return_value = []
        quiz = {"pregunta": "¿Qué es el DUA?", "respuesta_correcta": "Un marco de diseño."}
        self.provider.responses.create.return_value.output_text = '{"pregunta":"¿Qué es el DUA?","respuesta_correcta":"Un marco de diseño."}'
        session = answer.data["conversation_id"]
        question = self.chat({"question": "Otra pregunta", "mode": "quiz_pregunta", "conversation_id": session})
        self.assertEqual(question.data["tipo"], "quiz")
        self.assertEqual(question.data["pregunta"], quiz["pregunta"])
        self.assertEqual(question.data["conversation_id"], session)
        self.assertEqual(self.provider.responses.create.call_args.kwargs["max_output_tokens"], 400)

        grade = self.chat({"question": "Un marco", "mode": "quiz_respuesta", "conversation_id": session, "quiz": quiz})
        self.assertEqual(grade.status_code, 200)
        self.assertEqual(grade.data["conversation_id"], session)
        self.assertEqual(self.provider.responses.create.call_args.kwargs["max_output_tokens"], 500)
        self.assertEqual(self.provider.responses.create.call_count, 3)
        self.assertEqual(self.embedding.embed_query.call_count, 2)
