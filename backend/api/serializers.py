from rest_framework import serializers
from .models import Tema, Tarjeta


class TarjetaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tarjeta
        fields = [
            'id', 
            'orden',
            'tema', 
            'titulo', 
            'descripcion', 
            'imagen',
            'contenido_completo',      # ✨ NUEVO
            'imagenes_adicionales',    # ✨ NUEVO
            'videos',                  # ✨ NUEVO
            'archivos',                # ✨ NUEVO
            'created_at', 
            'updated_at'
        ]
        read_only_fields = ['id', 'ruta', 'created_at', 'updated_at']

    def validate_imagen(self, value):
        if not value:
            raise serializers.ValidationError("La imagen es requerida.")
        return value

    def validate_imagenes_adicionales(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Imagenes adicionales debe ser una lista de URLs.")
        return value

    def validate_videos(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Videos debe ser una lista de URLs.")
        return value

    def validate_archivos(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Archivos debe ser una lista de URLs.")
        return value


class TemaSerializer(serializers.ModelSerializer):
    tarjetas = TarjetaSerializer(many=True, read_only=True)

    class Meta:
        model = Tema
        fields = [
            'id',
            'orden',
            'titulo',
            'descripcion',
            'imagen',
            'ruta',
            'introduccion',
            'tarjetas',
            'fotos',
            'videos',
            'archivos',
            'referencias_bibliograficas',  # ✨ NUEVO
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['id', 'ruta', 'created_at', 'updated_at']

    def validate_imagen(self, value):
        if not value:
            raise serializers.ValidationError("La imagen es requerida.")
        return value

    def validate_fotos(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Fotos debe ser una lista de URLs.")
        return value

    def validate_videos(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Videos debe ser una lista de URLs o IDs.")
        return value

    def validate_archivos(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Archivos debe ser una lista de URLs.")
        return value


class TemaCreateUpdateSerializer(serializers.ModelSerializer):
    """Serializer para crear/actualizar tema sin incluir tarjetas anidadas"""
    class Meta:
        model = Tema
        fields = [
            'id',
            'orden',
            'titulo',
            'descripcion',
            'imagen',
            'ruta',
            'introduccion',
            'fotos',
            'videos',
            'archivos',
            'referencias_bibliograficas',  # ✨ NUEVO
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
