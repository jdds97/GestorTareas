from django.utils import timezone
from rest_framework import serializers

from .models import Task


class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = [
            'id',
            'titulo',
            'descripcion',
            'estado',
            'fecha_vencimiento',
            'creado_en',
            'actualizado_en',
        ]
        extra_kwargs = {
            'titulo': {'min_length': 3},
            'descripcion': {'max_length': 1000},
        }

    def validate_fecha_vencimiento(self, value):
        """
        No deja poner una fecha pasada, pero sí conservar la que ya tenía:
        una tarea vencida se tiene que poder completar.
        """
        actual = self.instance.fecha_vencimiento if self.instance else None
        if value and value != actual and value < timezone.localdate():
            raise serializers.ValidationError('La fecha de vencimiento no puede ser en el pasado')
        return value
