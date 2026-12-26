from django.urls import path
from rest_framework.generics import CreateAPIView
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .serializers import LoginSerializer, RegisterSerializer

urlpatterns = [
    path(
        'register/',
        CreateAPIView.as_view(
            serializer_class=RegisterSerializer, permission_classes=[AllowAny], authentication_classes=[]
        ),
        name='register',
    ),
    path('login/', TokenObtainPairView.as_view(serializer_class=LoginSerializer), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]
