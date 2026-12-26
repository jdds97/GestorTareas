import datetime

from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import AccessToken

ANA = {'username': 'ana', 'email': 'ana@example.com', 'password': 'bicicleta-roja-7'}


class AuthTests(APITestCase):
    def register(self, **changes):
        return self.client.post('/api/auth/register/', {**ANA, **changes})

    def login(self):
        self.register()
        return self.client.post('/api/auth/login/', ANA).json()

    def test_register_saves_the_user_and_never_returns_the_password(self):
        response = self.register()
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json(), {'username': 'ana', 'email': 'ana@example.com'})
        self.assertTrue(get_user_model().objects.get().check_password(ANA['password']))

    def test_a_weak_password_is_a_400_and_saves_nobody(self):
        response = self.register(password='12345678')
        self.assertEqual(response.status_code, 400)
        self.assertIn('password', response.json())
        self.assertEqual(get_user_model().objects.count(), 0)

    def test_a_password_like_the_username_is_a_400(self):
        response = self.register(username='bicicleta', password='bicicleta1')
        self.assertEqual(response.status_code, 400)
        self.assertIn('password', response.json())

    def test_a_username_can_only_be_used_once(self):
        self.register()
        response = self.register()
        self.assertEqual(response.status_code, 400)
        self.assertIn('username', response.json())
        self.assertEqual(get_user_model().objects.count(), 1)

    def test_a_wrong_password_is_a_401(self):
        self.register()
        response = self.client.post('/api/auth/login/', {**ANA, 'password': 'other'})
        self.assertEqual(response.status_code, 401)

    def test_after_the_access_token_expires_a_refresh_gives_one_that_works(self):
        tokens = self.login()
        expired = AccessToken(tokens['access'])
        expired.set_exp(lifetime=datetime.timedelta(seconds=-1))
        self.assertEqual(self.tasks_with(str(expired)), 401)
        response = self.client.post('/api/auth/token/refresh/', {'refresh': tokens['refresh']})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.tasks_with(response.json()['access']), 200)

    def test_a_token_says_who_you_are(self):
        self.assertEqual(AccessToken(self.login()['access'])['username'], 'ana')

    def test_an_access_token_is_not_a_refresh_token(self):
        response = self.client.post('/api/auth/token/refresh/', {'refresh': self.login()['access']})
        self.assertEqual(response.status_code, 401)

    def tasks_with(self, token):
        return self.client.get('/api/tasks/', headers={'Authorization': f'Bearer {token}'}).status_code
