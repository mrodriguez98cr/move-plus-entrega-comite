import secrets

from django.db import migrations, models


def regenerar_rutas_privadas(apps, schema_editor):
    Tema = apps.get_model("api", "Tema")
    usadas = set()

    for tema in Tema.objects.all().iterator():
        ruta = secrets.token_urlsafe(24)
        while ruta in usadas or Tema.objects.filter(ruta=ruta).exclude(pk=tema.pk).exists():
            ruta = secrets.token_urlsafe(24)
        usadas.add(ruta)
        tema.ruta = ruta
        tema.save(update_fields=["ruta"])


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0003_tema_referencias_bibliograficas"),
    ]

    operations = [
        migrations.AlterField(
            model_name="tema",
            name="ruta",
            field=models.CharField(blank=True, editable=False, max_length=64, unique=True),
        ),
        migrations.RunPython(regenerar_rutas_privadas, migrations.RunPython.noop),
    ]
