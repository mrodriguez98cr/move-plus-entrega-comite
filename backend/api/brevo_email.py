"""Backend de correo transaccional Brevo usando HTTPS (puerto 443)."""

import json
import re
from html import escape
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from django.conf import settings
from django.core.exceptions import ImproperlyConfigured
from django.core.mail.backends.base import BaseEmailBackend


class BrevoEmailBackend(BaseEmailBackend):
    """EnvÃ­a mensajes Django a la API transaccional de Brevo."""

    endpoint = "https://api.brevo.com/v3/smtp/email"

    @staticmethod
    def password_reset_html(text_body):
        """Crea una versiÃ³n visual del correo de recuperaciÃ³n."""
        match = re.search(r"https?://[^\s]+", text_body)
        if not match:
            return None
        reset_url = escape(match.group(0), quote=True)
        return f"""<!doctype html>
<html lang="es"><body style="margin:0;background:#f3f4f6;font-family:Arial,sans-serif;color:#1f2937;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;"><tr><td align="center">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,.08);">
      <tr><td style="background:#aa0000;padding:24px 32px;color:#ffffff;font-size:24px;font-weight:bold;">MOVE+</td></tr>
      <tr><td style="padding:32px;">
        <h1 style="margin:0 0 16px;font-size:24px;">Restablece tu contrase&ntilde;a</h1>
        <p style="line-height:1.6;">Recibimos una solicitud para cambiar la contrase&ntilde;a de tu cuenta.</p>
        <p style="line-height:1.6;">Presiona el siguiente bot&oacute;n para elegir una nueva contrase&ntilde;a:</p>
        <p style="margin:28px 0;text-align:center;"><a href="{reset_url}" style="display:inline-block;background:#aa0000;color:#ffffff;padding:14px 24px;border-radius:8px;text-decoration:none;font-weight:bold;">Crear nueva contrase&ntilde;a</a></p>
        <p style="padding:12px 14px;background:#fff7ed;border-radius:8px;line-height:1.5;"><strong>Importante:</strong> este enlace es v&aacute;lido durante 1 hora y deja de funcionar despu&eacute;s de usarlo.</p>
        <p style="color:#6b7280;line-height:1.6;">Si no solicitaste este cambio, puedes ignorar este correo.</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>"""

    def send_messages(self, email_messages):
        if not email_messages:
            return 0
        if not settings.BREVO_API_KEY or not settings.BREVO_SENDER_EMAIL:
            error = ImproperlyConfigured("Faltan BREVO_API_KEY o BREVO_SENDER_EMAIL.")
            if self.fail_silently:
                return 0
            raise error

        sent_messages = 0
        for email_message in email_messages:
            recipients = email_message.recipients()
            if not recipients:
                continue

            payload = {
                "sender": {
                    "email": settings.BREVO_SENDER_EMAIL,
                    "name": settings.BREVO_SENDER_NAME,
                },
                "to": [{"email": address} for address in recipients],
                "subject": email_message.subject,
            }
            if email_message.content_subtype == "html":
                payload["htmlContent"] = email_message.body
            else:
                payload["textContent"] = email_message.body
                password_reset_html = self.password_reset_html(email_message.body)
                if password_reset_html:
                    payload["htmlContent"] = password_reset_html

            request = Request(
                self.endpoint,
                data=json.dumps(payload).encode("utf-8"),
                headers={
                    "accept": "application/json",
                    "api-key": settings.BREVO_API_KEY,
                    "content-type": "application/json",
                },
                method="POST",
            )
            try:
                with urlopen(request, timeout=settings.EMAIL_TIMEOUT) as response:
                    if response.status not in (200, 201, 202):
                        raise RuntimeError(f"Brevo respondiÃ³ con estado {response.status}.")
            except (HTTPError, URLError, OSError, RuntimeError):
                if self.fail_silently:
                    continue
                raise
            sent_messages += 1

        return sent_messages
