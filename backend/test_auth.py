import unittest
import json
from app import create_app
from models import db, User

class TestAuthOnboarding(unittest.TestCase):
    def setUp(self):
        # Create app configure with test database
        self.app = create_app()
        self.app.config['TESTING'] = True
        self.app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
        self.app.config['JWT_SECRET_KEY'] = 'test_jwt_secret'
        
        self.client = self.app.test_client()
        
        with self.app.app_context():
            db.create_all()

    def tearDown(self):
        with self.app.app_context():
            db.session.remove()
            db.drop_all()

    def test_registration_and_login_flow(self):
        # 1. Register with onboarding parameters
        payload = {
            "username": "testuser",
            "email": "test@cultcoach.com",
            "password": "password123",
            "height": 178.5,
            "weight": 74.2,
            "fitness_goal": "Build Muscle",
            "experience_level": "Intermediate"
        }
        
        response = self.client.post(
            '/api/auth/register',
            data=json.dumps(payload),
            content_type='application/json'
        )
        
        self.assertEqual(response.status_code, 201)
        data = json.loads(response.data)
        self.assertIn("message", data)
        self.assertEqual(data["user"]["username"], "testuser")
        self.assertEqual(data["user"]["height"], 178.5)
        self.assertEqual(data["user"]["weight"], 74.2)
        self.assertEqual(data["user"]["fitness_goal"], "Build Muscle")
        self.assertEqual(data["user"]["experience_level"], "Intermediate")
        
        # Verify in DB
        with self.app.app_context():
            user = User.query.filter_by(email="test@cultcoach.com").first()
            self.assertIsNotNone(user)
            self.assertEqual(user.height, 178.5)
            self.assertEqual(user.weight, 74.2)
            self.assertEqual(user.fitness_goal, "Build Muscle")
            self.assertEqual(user.experience_level, "Intermediate")

        # 2. Login and verify token & user properties returned
        login_res = self.client.post(
            '/api/auth/login',
            data=json.dumps({
                "email": "test@cultcoach.com",
                "password": "password123"
            }),
            content_type='application/json'
        )
        
        self.assertEqual(login_res.status_code, 200)
        login_data = json.loads(login_res.data)
        self.assertIn("access_token", login_data)
        self.assertIn("user", login_data)
        self.assertEqual(login_data["user"]["username"], "testuser")
        token = login_data["access_token"]

        # 3. Access profile using access_token
        profile_res = self.client.get(
            '/api/auth/profile',
            headers={"Authorization": f"Bearer {token}"}
        )
        
        self.assertEqual(profile_res.status_code, 200)
        profile_data = json.loads(profile_res.data)
        self.assertEqual(profile_data["username"], "testuser")
        self.assertEqual(profile_data["height"], 178.5)
        self.assertEqual(profile_data["weight"], 74.2)
        self.assertEqual(profile_data["fitness_goal"], "Build Muscle")
        self.assertEqual(profile_data["experience_level"], "Intermediate")

if __name__ == '__main__':
    unittest.main()
