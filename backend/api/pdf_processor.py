"""Procesamiento de PDFs persistente con Neon/pgvector."""

from pathlib import Path

from django.conf import settings
from django.db import transaction
from PyPDF2 import PdfReader
from langchain_openai import OpenAIEmbeddings

from .models import DocumentoRAG, FragmentoRAG, Tema


def dividir_texto(texto, tamano=1200, overlap=200):
    """Divide texto intentando conservar límites de párrafos y oraciones."""
    inicio = 0
    while inicio < len(texto):
        fin = min(inicio + tamano, len(texto))
        if fin < len(texto):
            corte = max(texto.rfind(sep, inicio + 600, fin) for sep in ("\n\n", "\n", ". ", " "))
            if corte > inicio:
                fin = corte + 1
        fragmento = texto[inicio:fin].strip()
        if fragmento:
            yield fragmento
        if fin >= len(texto):
            return
        inicio = max(fin - overlap, inicio + 1)


def procesar_pdf_para_rag(pdf_path, tema_id, nombre_archivo, url, cloudinary_public_id):
    """Extrae, vectoriza y almacena el PDF en Neon de forma permanente."""
    if not settings.OPENAI_API_KEY:
        raise ValueError("OPENAI_API_KEY no está configurada")

    reader = PdfReader(pdf_path)
    fragmentos = []
    for numero_pagina, pagina in enumerate(reader.pages, start=1):
        texto = pagina.extract_text() or ""
        fragmentos.extend(
            {"contenido": fragmento, "pagina": numero_pagina}
            for fragmento in dividir_texto(texto)
        )

    if not fragmentos:
        raise ValueError("El PDF está vacío o no contiene texto extraíble")

    embeddings = OpenAIEmbeddings(
        model="text-embedding-3-small",
        api_key=settings.OPENAI_API_KEY,
    ).embed_documents([fragmento["contenido"] for fragmento in fragmentos])

    with transaction.atomic():
        tema = Tema.objects.get(pk=tema_id)
        documento, creado = DocumentoRAG.objects.update_or_create(
            tema=tema,
            nombre_archivo=nombre_archivo,
            defaults={"url": url, "cloudinary_public_id": cloudinary_public_id},
        )
        if not creado:
            documento.fragmentos.all().delete()
        FragmentoRAG.objects.bulk_create([
            FragmentoRAG(
                documento=documento,
                contenido=fragmento["contenido"],
                pagina=fragmento["pagina"],
                indice=indice,
                embedding=embeddings[indice],
            )
            for indice, fragmento in enumerate(fragmentos)
        ], batch_size=100)

    return documento


def eliminar_pdf_de_rag(tema_id, nombre_archivo):
    """Elimina el índice del documento de Neon y devuelve su registro."""
    documento = DocumentoRAG.objects.filter(
        tema_id=tema_id,
        nombre_archivo=nombre_archivo,
    ).first()
    if not documento:
        return None
    documento.delete()
    return documento
