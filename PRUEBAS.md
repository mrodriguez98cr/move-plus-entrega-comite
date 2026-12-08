# Pruebas de MOVE+

## Funcionalidad

Desde `backend`:

```powershell
.\.venv\Scripts\python.exe manage.py test api -v 2 --settings=moveplus_backend.test_settings
```

La batería cubre autenticación, permisos, CRUD y ordenamiento de temas y tarjetas, administración de usuarios, validación inicial de archivos y respuesta del chatbot cuando OpenAI no está configurado.

El 7 de diciembre de 2026 se ejecutaron **25 pruebas automatizadas**, incluidas **8 de seguridad del chat**, con SQLite aislado y OpenAI simulado. Todas aprobaron. Se comprobaron la validación de solicitudes, la expiración de sesiones, los límites por minuto y por día, y los límites aplicados a las llamadas al proveedor. El frontend también completó la compilación con `npm run build`.

## Rendimiento

Con el backend levantado en un ambiente aislado:

```powershell
.\.venv\Scripts\python.exe performance_test.py --requests 200 --concurrency 10 --output performance-results.json
```

Los umbrales predeterminados son p95 <= 500 ms y errores <= 1 %. Se pueden cambiar con `--p95-limit-ms` y `--max-error-rate`.

Para producción use una carga conservadora y autorización previa. No ejecute pruebas intensivas contra un servicio compartido sin coordinar una ventana.

## Ejecución histórica de rendimiento (19 de agosto de 2026)

- Funcionalidad: 17/17 pruebas aprobadas en 0,309 s con SQLite temporal.
- Rendimiento: 200/200 respuestas correctas, concurrencia 10 y 0 % de errores.
- Throughput local: 301,87 solicitudes/s.
- Latencia: media 28,84 ms; p50 22,32 ms; p95 35,92 ms; p99 220,63 ms.
- Resultado de los umbrales: aprobado.

Estas cifras corresponden al servidor de desarrollo local y endpoints de lectura con una base vacía. No representan todavía la capacidad de Render/Neon ni el desempeño con datos reales, carga de archivos o llamadas a OpenAI.
