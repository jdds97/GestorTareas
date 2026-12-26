from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import Task, User

admin.site.register(User, UserAdmin)


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ['titulo', 'usuario', 'estado', 'fecha_vencimiento']
    list_filter = ['estado']
    search_fields = ['titulo']
