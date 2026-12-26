import datetime

from django.utils import timezone
from rest_framework.test import APITestCase

from .models import Task, User

YESTERDAY = timezone.localdate() - datetime.timedelta(days=1)
TOMORROW = timezone.localdate() + datetime.timedelta(days=1)


class TaskApiTests(APITestCase):
    def setUp(self):
        self.ana = User.objects.create_user('ana', password='test-only')
        self.luis = User.objects.create_user('luis', password='test-only')
        self.client.force_authenticate(self.ana)

    def task(self, user=None, **fields):
        return Task.objects.create(usuario=user or self.ana, titulo='Buy milk', **fields)

    def test_needs_a_user(self):
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get('/api/tasks/').status_code, 401)

    def test_create_saves_the_task_for_the_current_user(self):
        response = self.client.post('/api/tasks/', {'titulo': 'Buy milk', 'fecha_vencimiento': TOMORROW})
        self.assertEqual(response.status_code, 201)
        self.assertEqual(Task.objects.get().usuario, self.ana)

    def test_a_past_due_date_is_a_400_and_saves_nothing(self):
        response = self.client.post('/api/tasks/', {'titulo': 'Buy milk', 'fecha_vencimiento': YESTERDAY})
        self.assertEqual(response.status_code, 400)
        self.assertIn('fecha_vencimiento', response.json())
        self.assertEqual(Task.objects.count(), 0)

    def test_a_long_description_is_a_400_and_saves_nothing(self):
        response = self.client.post('/api/tasks/', {'titulo': 'Buy milk', 'descripcion': 'x' * 1001})
        self.assertEqual(response.status_code, 400)
        self.assertIn('descripcion', response.json())
        self.assertEqual(Task.objects.count(), 0)

    def test_a_short_title_or_an_unknown_status_is_a_400(self):
        for wrong in ({'titulo': 'ab'}, {'titulo': 'Buy milk', 'estado': 'lost'}):
            with self.subTest(wrong):
                self.assertEqual(self.client.post('/api/tasks/', wrong).status_code, 400)
        self.assertEqual(Task.objects.count(), 0)

    def test_an_overdue_task_can_be_completed(self):
        task = self.task(fecha_vencimiento=YESTERDAY)
        response = self.client.patch(
            f'/api/tasks/{task.id}/', {'estado': 'completed', 'fecha_vencimiento': YESTERDAY}
        )
        self.assertEqual(response.status_code, 200)
        task.refresh_from_db()
        self.assertEqual(task.estado, 'completed')

    def test_a_due_date_cannot_be_moved_to_the_past(self):
        task = self.task(fecha_vencimiento=TOMORROW)
        response = self.client.patch(f'/api/tasks/{task.id}/', {'fecha_vencimiento': YESTERDAY})
        self.assertEqual(response.status_code, 400)
        task.refresh_from_db()
        self.assertEqual(task.fecha_vencimiento, TOMORROW)

    def test_a_task_in_progress_cannot_be_deleted(self):
        task = self.task(estado='in_progress')
        response = self.client.delete(f'/api/tasks/{task.id}/')
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json(), {'non_field_errors': ['No se puede eliminar una tarea en progreso']})
        self.assertTrue(Task.objects.filter(id=task.id).exists())

    def test_a_pending_task_can_be_deleted(self):
        task = self.task()
        self.assertEqual(self.client.delete(f'/api/tasks/{task.id}/').status_code, 204)
        self.assertEqual(Task.objects.count(), 0)

    def test_nobody_sees_or_changes_the_tasks_of_others(self):
        task = self.task(user=self.luis)
        url = f'/api/tasks/{task.id}/'
        self.assertEqual(self.client.get('/api/tasks/').json(), [])
        self.assertEqual(self.client.get(url).status_code, 404)
        self.assertEqual(self.client.patch(url, {'titulo': 'Mine now'}).status_code, 404)
        self.assertEqual(self.client.delete(url).status_code, 404)
        task.refresh_from_db()
        self.assertEqual(task.titulo, 'Buy milk')
