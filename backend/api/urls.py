from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from . import views  # Importar desde la app actual (api)

# Router para ViewSets
router = DefaultRouter()
router.register(r'temas', views.TemaViewSet, basename='tema')
router.register(r'tarjetas', views.TarjetaViewSet, basename='tarjeta')

urlpatterns = [
    path('uploads/images/', views.upload_image, name='upload_image'),
    # Autenticación
    path('auth/login/', views.login_view, name='login'),
    path('auth/logout/', views.logout_view, name='logout'),
    path('auth/verify/', views.verify_token, name='verify_token'),
    path('auth/me/', views.current_user, name='current_user'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/password-reset/request/', views.request_password_reset, name='request_password_reset'),
    path('auth/password-reset/confirm/', views.confirm_password_reset, name='confirm_password_reset'),
    
    # Chatbot
    path('chat/', views.chat, name='chat'),

        # RAG Management
    path('rag/documentos/', views.listar_documentos_rag, name='listar_documentos_rag'),
    path('rag/documentos/eliminar/', views.eliminar_documento_rag, name='eliminar_documento_rag'),
    path('rag/limpiar/', views.limpiar_rag_completo, name='limpiar_rag_completo'),

    
    
    
    # Gestión de usuarios (solo admin)
    path('auth/register/', views.register_user, name='register_user'),
    path('auth/usuarios/', views.list_users, name='list_users'),
    path('auth/usuarios/<int:user_id>/', views.update_user, name='update_user'),
    path('auth/usuarios/<int:user_id>/delete/', views.delete_user, name='delete_user'),
    path('auth/usuarios/<int:user_id>/reset-password/', views.reset_password, name='reset_password'),
    
    # Incluir rutas del router (temas y tarjetas)
    path('', include(router.urls)),
]
