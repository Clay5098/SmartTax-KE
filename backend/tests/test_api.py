import os
import unittest

from fastapi.testclient import TestClient

# Use an in-memory SQLite database for tests
os.environ['SMARTTAX_DATABASE_URL'] = 'sqlite:///:memory:'
os.environ['SMARTTAX_JWT_SECRET'] = 'test-secret'

from smarttax.main import app  # noqa: E402


class SmartTaxApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client_context = TestClient(app)
        cls.client = cls.client_context.__enter__()

    @classmethod
    def tearDownClass(cls):
        cls.client_context.__exit__(None, None, None)

    def test_register_login_and_me(self):
        payload = {
            'full_name': 'Test User',
            'email': 'test@example.com',
            'password': 'Password123',
        }

        register_resp = self.client.post('/api/auth/register', json=payload)
        self.assertEqual(register_resp.status_code, 200)
        data = register_resp.json()
        self.assertIn('access_token', data)
        self.assertEqual(data['user']['email'], payload['email'])

        token = data['access_token']
        auth_header = {'Authorization': f'Bearer {token}'}

        me_resp = self.client.get('/api/auth/me', headers=auth_header)
        self.assertEqual(me_resp.status_code, 200)
        self.assertEqual(me_resp.json()['email'], payload['email'])

        login_resp = self.client.post('/api/auth/login', json={
            'email': payload['email'],
            'password': payload['password'],
        })
        self.assertEqual(login_resp.status_code, 200)
        self.assertIn('access_token', login_resp.json())

    def test_seed_demo_and_draft_return_and_risk(self):
        payload = {
            'full_name': 'Seed User',
            'email': 'seed@example.com',
            'password': 'SeedPassword123',
        }

        register_resp = self.client.post('/api/auth/register', json=payload)
        self.assertEqual(register_resp.status_code, 200)
        token = register_resp.json()['access_token']
        auth_header = {'Authorization': f'Bearer {token}'}

        seed_resp = self.client.post('/api/transactions/seed-demo', headers=auth_header)
        self.assertEqual(seed_resp.status_code, 200)
        seeded = seed_resp.json()
        self.assertGreater(len(seeded), 0)

        draft_resp = self.client.get('/api/returns/draft', headers=auth_header)
        self.assertEqual(draft_resp.status_code, 200)
        draft_data = draft_resp.json()
        self.assertIn('total_income', draft_data)
        self.assertIn('estimated_vat_liability', draft_data)

        risk_resp = self.client.get('/api/risk/alerts', headers=auth_header)
        self.assertEqual(risk_resp.status_code, 200)
        risk_data = risk_resp.json()
        self.assertIn('risk_score', risk_data)

    def test_assistant_tax_query(self):
        payload = {
            'full_name': 'Assistant User',
            'email': 'assistant@example.com',
            'password': 'Assistant1234',
        }

        register_resp = self.client.post('/api/auth/register', json=payload)
        self.assertEqual(register_resp.status_code, 200)
        token = register_resp.json()['access_token']
        auth_header = {'Authorization': f'Bearer {token}'}

        chat_resp = self.client.post(
            '/api/assistant/chat',
            headers=auth_header,
            json={'message': 'What is PAYE?', 'session_id': None},
        )
        self.assertEqual(chat_resp.status_code, 200)
        chat_data = chat_resp.json()
        self.assertTrue(chat_data['in_scope'])
        self.assertIsInstance(chat_data['reply'], str)
        self.assertGreater(len(chat_data['reply']), 0)

        unrelated_resp = self.client.post(
            '/api/assistant/chat',
            headers=auth_header,
            json={'message': 'Tell me a joke', 'session_id': chat_data['session_id']},
        )
        self.assertEqual(unrelated_resp.status_code, 200)
        unrelated_data = unrelated_resp.json()
        self.assertFalse(unrelated_data['in_scope'])

    def test_password_reset_token_is_single_use(self):
        payload = {
            'full_name': 'Reset User',
            'email': 'reset@example.com',
            'password': 'OldPassword123',
        }

        register_resp = self.client.post('/api/auth/register', json=payload)
        self.assertEqual(register_resp.status_code, 200)

        request_resp = self.client.post(
            '/api/auth/password-reset/request',
            json={'email': payload['email']},
        )
        self.assertEqual(request_resp.status_code, 200)
        reset_token = request_resp.json()['reset_token']
        self.assertIsInstance(reset_token, str)

        confirm_resp = self.client.post(
            '/api/auth/password-reset/confirm',
            json={'token': reset_token, 'password': 'NewPassword123'},
        )
        self.assertEqual(confirm_resp.status_code, 200)

        old_login = self.client.post('/api/auth/login', json={
            'email': payload['email'],
            'password': payload['password'],
        })
        self.assertEqual(old_login.status_code, 401)

        new_login = self.client.post('/api/auth/login', json={
            'email': payload['email'],
            'password': 'NewPassword123',
        })
        self.assertEqual(new_login.status_code, 200)

        reused_token = self.client.post(
            '/api/auth/password-reset/confirm',
            json={'token': reset_token, 'password': 'AnotherPassword123'},
        )
        self.assertEqual(reused_token.status_code, 400)


if __name__ == '__main__':
    unittest.main()
