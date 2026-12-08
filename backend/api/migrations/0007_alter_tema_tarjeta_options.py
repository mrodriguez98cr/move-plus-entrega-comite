from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [('api', '0006_tema_tarjeta_orden')]
    operations = [
        migrations.AlterModelOptions(
            name='tema',
            options={'ordering': ['orden', 'created_at', 'id'], 'verbose_name': 'Tema', 'verbose_name_plural': 'Temas'},
        ),
        migrations.AlterModelOptions(
            name='tarjeta',
            options={'ordering': ['orden', 'created_at', 'id'], 'verbose_name': 'Tarjeta', 'verbose_name_plural': 'Tarjetas'},
        ),
    ]
