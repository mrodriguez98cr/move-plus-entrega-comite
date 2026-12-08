# Despliegue de Move Plus

Esta guia usa Neon para Postgres, Render para el backend Django y Vercel para el frontend React/Vite.

## 1. Crear la base en Neon

1. Crea un proyecto en Neon.
2. Copia la cadena de conexion de Postgres.
3. Usa la URL con este formato en Render:

```env
DATABASE_URL=postgres://USUARIO:PASSWORD@HOST:5432/NOMBRE_DB?sslmode=require
```

## 2. Publicar el backend en Render

1. Sube el proyecto a GitHub.
2. En Render, crea un Blueprint usando `render.yaml` o crea un Web Service manual.
3. Si lo haces manual, usa:

```text
Root Directory: backend
Build Command: pip install -r requirements.txt && python manage.py collectstatic --noinput
Start Command: python manage.py migrate && gunicorn moveplus_backend.wsgi:application
```

4. Configura estas variables:

```env
DEBUG=False
SECRET_KEY=una-clave-larga-y-secreta
DATABASE_URL=postgres://USUARIO:PASSWORD@HOST:5432/NOMBRE_DB?sslmode=require
ALLOWED_HOSTS=tu-backend.onrender.com
CORS_ALLOW_ALL_ORIGINS=False
CORS_ALLOWED_ORIGINS=https://tu-frontend.vercel.app
OPENAI_API_KEY=
CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME
OPENAI_CHAT_MODEL=gpt-5.6-sol
OPENAI_REASONING_EFFORT=medium
CHROMA_DIR=/var/data/chroma
MEDIA_ROOT=/var/data/media
```

`OPENAI_API_KEY` solo es necesaria para chat RAG y procesamiento de PDFs con embeddings. El chat usa GPT-5.6 Sol por defecto; puedes cambiar `OPENAI_CHAT_MODEL` a `gpt-5.6-terra` para reducir costo y latencia.

### Persistencia gratuita de PDFs y del chat

El chat usa la base compartida para las cuotas y la memoria conversacional. Despliega el backend con las migraciones y el frontend juntos para que el cliente reutilice el identificador que recibe del servidor.

- `CHAT_REQUESTS_PER_MINUTE` define el máximo por IP y minuto fijo. Valor predeterminado de 8.
- `CHAT_DAILY_REQUESTS_PER_IP` define el máximo de solicitudes de IA por IP y día UTC. Valor predeterminado de 500.
- `CHAT_DAILY_REQUEST_LIMIT` define el máximo global de solicitudes del chat que pueden usar IA por día UTC. Valor predeterminado de 10.000. La cuota del chat es independiente del presupuesto de OpenAI y del procesamiento de documentos.
- `CHAT_TRUSTED_PROXY_HOPS=0` usa la IP de la conexión. En Render, verifica cómo el ingreso construye `X-Forwarded-For` y configura el número de saltos confiables desde la derecha. Confirma que dos clientes distintos tengan cuotas independientes. Con el valor 0 detrás de un proxy, los visitantes pueden compartir su cuota.

Render borra el sistema de archivos temporal en cada deploy. MOVE+ guarda los PDFs en Cloudinary y los embeddings en Neon/pgvector, por lo que no requiere un disco persistente de Render. Configura `CLOUDINARY_URL` en Render y ejecuta las migraciones al desplegar.

### Imágenes subidas por usuarios

La aplicación permite subir imágenes JPG, PNG, WEBP o GIF (hasta 10 MB) desde los formularios de temas, tarjetas y galerías. En local se almacenan en `backend/media/images/`.

En Render gratuito el sistema de archivos es efímero: las imágenes subidas pueden perderse cuando el servicio se reinicia o se vuelve a desplegar. Para conservarlas en producción, configura almacenamiento externo (por ejemplo Cloudinary, S3 o Cloudflare R2) antes de depender de esta función con usuarios reales.

## 3. Crear usuario admin en Render

Cuando el backend este publicado, abre Shell en Render y ejecuta:

```bash
python manage.py createsuperuser
```

## 4. Publicar el frontend en Vercel

1. Importa el repositorio en Vercel.
2. Configura:

```text
Root Directory: frontend
Build Command: npm run build
Output Directory: dist
```

3. Agrega esta variable:

```env
VITE_API_URL=https://tu-backend.onrender.com
```

4. Despues de publicar el frontend, vuelve a Render y actualiza:

```env
CORS_ALLOWED_ORIGINS=https://tu-frontend.vercel.app
```

El archivo `frontend/vercel.json` ya configura Vercel para que las rutas de React, como `/temas/...` y `/editar-tema/...`, no devuelvan 404 al abrirlas directamente o recargar la página.

## 5. Migrar datos desde SQLite

Si quieres subir datos locales existentes:

1. Exporta los datos con SQLite activo:

```powershell
cd backend
$env:PYTHONUTF8="1"
.\.venv\Scripts\python.exe manage.py dumpdata api auth.User --natural-foreign --natural-primary --indent 2 --output ..\backups\sqlite-to-postgres.json
```

2. Configura `DATABASE_URL` con Postgres.
3. Ejecuta:

```powershell
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py loaddata ..\backups\sqlite-to-postgres.json
```

Para este proyecto ya limpiamos temas, tarjetas y tokens; normalmente conviene empezar limpio y crear de nuevo el admin en produccion.
