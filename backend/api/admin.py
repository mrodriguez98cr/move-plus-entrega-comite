from django.contrib import admin
from .models import Tema, Tarjeta


@admin.register(Tema)
class TemaAdmin(admin.ModelAdmin):
    list_display = ['id', 'titulo', 'ruta', 'created_at']
    list_filter = ['created_at', 'updated_at']
    search_fields = ['titulo', 'descripcion', 'ruta']
    readonly_fields = ['ruta', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Información Básica', {
            'fields': ('titulo', 'descripcion', 'imagen')
        }),
        ('Contenido Adicional', {
            'fields': ('introduccion', 'fotos', 'videos', 'archivos'),
            'classes': ('collapse',)
        }),
        ('Metadatos', {
            'fields': ('ruta', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    

@admin.register(Tarjeta)
class TarjetaAdmin(admin.ModelAdmin):
    list_display = ['id', 'titulo', 'tema', 'created_at']
    list_filter = ['tema', 'created_at', 'updated_at']
    search_fields = ['titulo', 'descripcion']
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        ('Información', {
            'fields': ('tema', 'titulo', 'descripcion', 'imagen')
        }),
        ('Metadatos', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
