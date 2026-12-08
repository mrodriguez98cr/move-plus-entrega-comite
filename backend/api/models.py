import secrets

from django.db import models
from django.db.models import Max
from pgvector.django import VectorField


def generar_ruta_privada():
    return secrets.token_urlsafe(24)


class Tema(models.Model):
    titulo = models.CharField(max_length=200)
    descripcion = models.TextField()
    imagen = models.URLField(max_length=500)
    ruta = models.CharField(max_length=64, unique=True, blank=True, editable=False)
    introduccion = models.TextField(blank=True, null=True)
    fotos = models.JSONField(default=list, blank=True)
    videos = models.JSONField(default=list, blank=True)
    archivos = models.JSONField(default=list, blank=True)
    orden = models.PositiveIntegerField(default=0, db_index=True)
    
    # ✨ NUEVO: Referencias bibliográficas
    referencias_bibliograficas = models.TextField(
        blank=True, 
        null=True, 
        help_text="Referencias bibliográficas del tema (una por línea o texto libre)"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Tema'
        verbose_name_plural = 'Temas'
        ordering = ['orden', 'created_at', 'id']

    def save(self, *args, **kwargs):
        if self._state.adding and self.orden == 0:
            self.orden = (Tema.objects.aggregate(max_orden=Max('orden'))['max_orden'] or 0) + 1
        if not self.ruta:
            ruta = generar_ruta_privada()
            while Tema.objects.filter(ruta=ruta).exists():
                ruta = generar_ruta_privada()
            self.ruta = ruta
        super().save(*args, **kwargs)

    def __str__(self):
        return self.titulo


class Tarjeta(models.Model):
    tema = models.ForeignKey(
        Tema, 
        related_name='tarjetas', 
        on_delete=models.CASCADE
    )
    # Campos básicos (se muestran en la tarjeta)
    titulo = models.CharField(max_length=200)
    descripcion = models.TextField()  # Descripción corta
    imagen = models.URLField(max_length=500)  # Imagen principal
    
    # ✨ CAMPOS NUEVOS (solo se muestran en el modal)
    contenido_completo = models.TextField(blank=True, null=True, help_text="Texto completo que se muestra en el modal")
    imagenes_adicionales = models.JSONField(default=list, blank=True, help_text="URLs de imágenes adicionales")
    videos = models.JSONField(default=list, blank=True, help_text="URLs de videos")
    archivos = models.JSONField(default=list, blank=True, help_text="URLs de archivos descargables")
    orden = models.PositiveIntegerField(default=0, db_index=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Tarjeta'
        verbose_name_plural = 'Tarjetas'
        ordering = ['orden', 'created_at', 'id']

    def save(self, *args, **kwargs):
        if self._state.adding and self.orden == 0:
            self.orden = (Tarjeta.objects.filter(tema=self.tema).aggregate(max_orden=Max('orden'))['max_orden'] or 0) + 1
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.titulo} - {self.tema.titulo}"


class DocumentoRAG(models.Model):
    """Archivo persistente y su índice semántico asociado."""
    tema = models.ForeignKey(Tema, related_name="documentos_rag", on_delete=models.CASCADE)
    nombre_archivo = models.CharField(max_length=255)
    url = models.URLField(max_length=1000)
    cloudinary_public_id = models.CharField(max_length=500, unique=True)
    creado_en = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["tema", "nombre_archivo"], name="documento_rag_tema_nombre_unico"),
        ]
        ordering = ["nombre_archivo"]


class FragmentoRAG(models.Model):
    """Fragmento de PDF y su embedding almacenado en Neon con pgvector."""
    documento = models.ForeignKey(DocumentoRAG, related_name="fragmentos", on_delete=models.CASCADE)
    contenido = models.TextField()
    pagina = models.PositiveIntegerField()
    indice = models.PositiveIntegerField()
    embedding = VectorField(dimensions=1536)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["documento", "indice"], name="fragmento_rag_documento_indice_unico"),
        ]
        ordering = ["indice"]


class ChatUsageWindow(models.Model):
    key = models.CharField(max_length=80, primary_key=True)
    count = models.PositiveIntegerField(default=0)
    expires_at = models.DateTimeField(db_index=True)


class ChatSession(models.Model):
    id = models.UUIDField(primary_key=True, editable=False)
    state = models.JSONField(default=dict)
    expires_at = models.DateTimeField(db_index=True)
