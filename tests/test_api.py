def test_read_main(client):
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Welcome to the LMS API"}

def test_signup(client):
    response = client.post(
        "/auth/signup",
        json={"email": "newuser@example.com", "password": "password", "name": "New User", "role": "student"},
    )
    assert response.status_code == 200, f"Signup failed: {response.text}"
    assert response.json()["email"] == "newuser@example.com"

def test_login(client):
    # First signup
    client.post(
        "/auth/signup",
        json={"email": "loginuser@example.com", "password": "password", "name": "Login User", "role": "student"},
    )
    # Then login
    response = client.post(
        "/auth/login",
        data={"username": "loginuser@example.com", "password": "password"},
    )
    assert response.status_code == 200
    assert "access_token" in response.json()

def test_create_course_restricted(client):
    # Signup as student
    client.post(
        "/auth/signup",
        json={"email": "student@example.com", "password": "password", "name": "Student", "role": "student"},
    )
    # Login
    login_res = client.post(
        "/auth/login",
        data={"username": "student@example.com", "password": "password"},
    )
    assert login_res.status_code == 200, f"Login failed: {login_res.text}"
    token = login_res.json()["access_token"]
    
    # Try to create course (should fail)
    response = client.post(
        "/courses/",
        json={"title": "Test Course", "description": "Desc"},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 403

def test_create_course_teacher(client):
    # Signup as teacher
    client.post(
        "/auth/signup",
        json={"email": "teacher@example.com", "password": "password", "name": "Teacher", "role": "teacher"},
    )
    # Login
    login_res = client.post(
        "/auth/login",
        data={"username": "teacher@example.com", "password": "password"},
    )
    assert login_res.status_code == 200, f"Login failed: {login_res.text}"
    token = login_res.json()["access_token"]
    
    # Create course
    response = client.post(
        "/courses/",
        json={"title": "Test Course", "description": "Desc"},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    assert response.json()["title"] == "Test Course"
