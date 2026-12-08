# MOVE+

**Plataforma educativa para la Escuela de Ciencias del Movimiento Humano y Calidad de Vida (CIEMHCAVI)**

Proyecto Final de Graduación de Ingeniería en Sistemas de la Universidad Nacional de Costa Rica, desarrollado en colaboración con la Escuela de Informática. MOVE+ reúne módulos sobre modelos de aprendizaje y permite consultar sus materiales con un asistente académico o practicar con preguntas de autoevaluación.

[Ver MOVE+ en producción](https://move-plus.vercel.app/) · [Consultar la API pública de temas](https://moveplus-backend-61ts.onrender.com/api/temas/) · [Guía de despliegue](DEPLOYMENT.md) · [Guía de pruebas](PRUEBAS.md)

## Funcionalidades

| Funcionalidad | Cómo verla |
| --- | --- |
| Catálogo público | Abrir los módulos de aprendizaje desde la página de inicio y entrar a un tema. |
| Recursos de un módulo | Abrir **Diseño Universal para el Aprendizaje (DUA)** para consultar su contenido, bibliografía, PDF y videos. |
| Asistente académico | Abrir **Asistente IA** y preguntar «¿Cuáles son los tres principios del DUA? Indicá el PDF y la página». La respuesta puede incluir referencias a los fragmentos recuperados. |
| Autoevaluación | Pedir «Dame una sola pregunta de práctica sobre las múltiples formas de representación en el DUA» y responder la pregunta generada para recibir retroalimentación. |
| Administración | Con una cuenta autorizada se pueden gestionar temas, tarjetas y archivos. La gestión de usuarios está reservada a cuentas administrativas. |

En una instalación nueva, el catálogo se crea vacío. Los datos y documentos de producción se consultan en el sitio publicado.

## Arquitectura y despliegue

| Componente | Implementación |
| --- | --- |
| Aplicación web | React, TypeScript, Vite y Tailwind CSS. El frontend se publica en Vercel. |
| API | Django 5.2 y Django REST Framework. El backend se ejecuta en Render. La autenticación usa JWT con Simple JWT. |
| Persistencia | PostgreSQL administrado en Neon. La extensión pgvector almacena y permite consultar los embeddings. |
| Archivos | Cloudinary almacena los archivos de contenido. La base de datos conserva sus referencias y los fragmentos indexados. |
| Asistente | El backend extrae texto de los PDF, genera embeddings con `text-embedding-3-small` y busca fragmentos en PostgreSQL. Envía el contexto recuperado a la API de OpenAI Responses con el modelo configurado en `OPENAI_CHAT_MODEL`. |

## Ejecutar localmente

Se requiere Python 3.13, Node.js 22 y npm. Los comandos de este ejemplo usan PowerShell y se ejecutan desde la raíz del proyecto.

### 1. Preparar las dependencias y la base de datos

```powershell
.\setup.ps1
```

El script instala las dependencias y crea los archivos `.env` a partir de los ejemplos si aún hacen falta. Prepará una base de datos PostgreSQL compatible con `pgvector` y configurá su conexión en `backend/.env`.

```dotenv
DATABASE_URL=postgresql://usuario:contraseña@localhost:5432/moveplus
```

Ejecutá las migraciones desde la raíz del proyecto. Creá un superusuario si necesitás acceder a la administración.

```powershell
Set-Location backend
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py createsuperuser
Set-Location ..
```

### 2. Iniciar los servicios

```powershell
.\start-dev.ps1
```

- Aplicación web en [localhost:5173](http://localhost:5173).
- API en [localhost:8000/api/temas/](http://localhost:8000/api/temas/).
- Administración de Django en [localhost:8000/admin/](http://localhost:8000/admin/).

En macOS o Linux, copiá los archivos `.env.example` como `.env` en ambos directorios y configurá `DATABASE_URL`. Dentro de `backend`, creá un entorno con `python3 -m venv .venv`, instalá las dependencias con `.venv/bin/python -m pip install -r requirements.txt`, y ejecutá `manage.py migrate` y `manage.py runserver 8000` con `.venv/bin/python`. En otra terminal, desde `frontend`, ejecutá `npm ci` y `npm run dev`.

### Activar el asistente con PDF propios

Agregá `OPENAI_API_KEY` para el asistente y la indexación, y `CLOUDINARY_URL` para guardar archivos. Luego cargá un PDF de texto desde la administración de un tema y hacé una consulta sobre su contenido. El frontend usa `VITE_API_URL` para localizar el backend.

## Pruebas y controles del asistente

```powershell
Set-Location backend
.\.venv\Scripts\python.exe manage.py test api --settings=moveplus_backend.test_settings -v 2
Set-Location ..\frontend
npm run build
```

La última verificación local registró **25 pruebas aprobadas**, incluidas **8 de seguridad del chat**. Las pruebas del chat se ejecutan en un entorno aislado con un proveedor simulado. El frontend también completó la compilación.

El backend valida las entradas antes de usar IA, vence el historial tras 60 minutos de inactividad y aplica límites configurables de **8 consultas por minuto por IP**, **500 por día por IP** y **10.000 por día para toda la aplicación**. Al alcanzar una cuota, el backend devuelve HTTP 429 antes de llamar al proveedor. Las cuotas diarias se reinician a medianoche UTC. La configuración del proxy y la comprobación del límite por IP en Render están descritas en la [guía de despliegue](DEPLOYMENT.md).

## Organización del repositorio

| Ruta | Contenido |
| --- | --- |
| `backend/api/` | Vistas, validación, modelos, migraciones, pruebas e indexación de PDF. |
| `backend/moveplus_backend/` | Configuración de Django, rutas principales y configuración aislada de pruebas. |
| `frontend/src/` | Páginas, componentes, autenticación y cliente de la API. |
| `render.yaml` y `frontend/vercel.json` | Configuración de despliegue. |

