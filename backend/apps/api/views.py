from rest_framework import permissions, viewsets
from rest_framework.exceptions import ValidationError

from .models import Task
from .serializers import TaskSerializer


class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Solo las tareas del usuario actual: las de otros dan 404
        return Task.objects.filter(usuario=self.request.user)

    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)

    def perform_destroy(self, instance):
        if instance.estado == 'in_progress':
            raise ValidationError({"error": "No se puede eliminar una tarea en progreso"})
        instance.delete()
