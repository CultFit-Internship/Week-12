import unittest
import json
from app import create_app
from models import db, User, Workout, Exercise

class TestWorkoutManagement(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.app.config['TESTING'] = True
        self.app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
        self.app.config['JWT_SECRET_KEY'] = 'test_jwt_secret'
        self.client = self.app.test_client()
        
        with self.app.app_context():
            db.create_all()
            # Register a dummy user to authenticate requests
            user = User(username="testrunner", email="runner@cultcoach.com")
            user.set_password("run123")
            db.session.add(user)
            db.session.commit()

        # Get JWT Token
        res = self.client.post(
            '/api/auth/login',
            data=json.dumps({"email": "runner@cultcoach.com", "password": "run123"}),
            content_type='application/json'
        )
        self.token = json.loads(res.data)["access_token"]
        self.headers = {"Authorization": f"Bearer {self.token}"}

    def tearDown(self):
        with self.app.app_context():
            db.session.remove()
            db.drop_all()

    def test_create_and_get_workout_with_new_fields(self):
        payload = {
            "duration": 45,
            "type": "strength",
            "form_score": 92,
            "calories": 350,
            "exercises": [
                {"name": "Squat", "sets": 3, "reps": 10, "weight": 60}
            ]
        }
        
        # 1. Create Workout
        create_res = self.client.post(
            '/api/workouts/',
            data=json.dumps(payload),
            content_type='application/json',
            headers=self.headers
        )
        self.assertEqual(create_res.status_code, 201)
        data = json.loads(create_res.data)
        self.assertEqual(data["duration"], 45)
        self.assertEqual(data["type"], "strength")
        self.assertEqual(data["form_score"], 92)
        self.assertEqual(data["calories"], 350)
        self.assertEqual(len(data["exercises"]), 1)
        self.assertEqual(data["exercises"][0]["name"], "Squat")
        
        # 2. Get Workouts
        get_res = self.client.get('/api/workouts/', headers=self.headers)
        self.assertEqual(get_res.status_code, 200)
        workouts = json.loads(get_res.data)
        self.assertEqual(len(workouts), 1)
        self.assertEqual(workouts[0]["form_score"], 92)
        self.assertEqual(workouts[0]["calories"], 350)

if __name__ == '__main__':
    unittest.main()
