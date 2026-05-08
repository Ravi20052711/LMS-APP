import requests
import time

BASE_URL = "http://127.0.0.1:8000"

def run_test():
    teacher_email = f"test_{int(time.time())}@example.com"
    teacher_data = {
        "email": teacher_email,
        "password": "password123",
        "name": "Test Teacher",
        "role": "teacher"
    }
    requests.post(f"{BASE_URL}/auth/signup", json=teacher_data)
    login_res = requests.post(f"{BASE_URL}/auth/login", data={"username": teacher_email, "password": "password123"})
    token = login_res.json()["access_token"]

    course_data = {"title": "Test Course", "description": "Desc"}
    res = requests.post(f"{BASE_URL}/courses/", json=course_data, headers={"Authorization": f"Bearer {token}"})
    print("Status:", res.status_code)
    print("Response:", res.text)

if __name__ == "__main__":
    run_test()
