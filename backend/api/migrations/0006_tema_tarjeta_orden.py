from django.db import migrations, models


def asignar_orden_inicial(apps, schema_editor):
    Tema = apps.get_model('api', 'Tema')
    Tarjeta = apps.get_model('api', 'Tarjeta')
    for index, tema in enumerate(Tema.objects.order_by('created_at', 'id'), start=1):
        tema.orden = index
        tema.save(update_fields=['orden'])
    for tema in Tema.objects.all():
        for index, tarjeta in enumerate(Tarjeta.objects.filter(tema_id=tema.id).order_by('created_at', 'id'), start=1):
            tarjeta.orden = index
            tarjeta.save(update_fields=['orden'])


class Migration(migrations.Migration):
    dependencies = [('api', '0005_documentorag_fragmentorag_and_more')]
    operations = [
        migrations.AddField(model_name='tema', name='orden', field=models.PositiveIntegerField(db_index=True, default=0)),
        migrations.AddField(model_name='tarjeta', name='orden', field=models.PositiveIntegerField(db_index=True, default=0)),
        migrations.RunPython(asignar_orden_inicial, migrations.RunPython.noop),
    ]
