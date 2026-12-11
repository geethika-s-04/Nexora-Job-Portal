# Nexora – Job Portal

Nexora is a Django-based job portal designed to connect job seekers with recruiters through a simple and user-friendly platform.

## Features

### Candidate
- User registration and login
- Browse and view job listings
- Apply for jobs
- Prevent duplicate applications
- Candidate dashboard
- Edit profile
- Track application status

### Recruiter
- Recruiter dashboard
- Add, edit and delete job listings
- View candidate applications
- Update application statuses
- View recruitment statistics

## Tech Stack
- Python
- Django
- SQLite
- HTML
- CSS
- JavaScript
- Bootstrap

## Project Setup

1. Clone the repository:
   ```bash
   git https://github.com/geethika-s-04/Nexora-Job-Portal.git
   cd Nexora-Job-Portal
   ```

2. Create a virtual environment:
   ```bash
   python -m venv myenv
   ```

3. Activate it (Windows):
   ```bash
   myenv\Scripts\activate
   ```

4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Create a `.env` file in the project root:
   ```env
   DJANGO_SECRET_KEY=your_secret_key
   DJANGO_DEBUG=True
   ```

6. Apply migrations:
   ```bash
   python manage.py migrate
   ```

7. Start the development server:
   ```bash
   python manage.py runserver
   ```

8. Open `http://127.0.0.1:8000/` in your browser.

## Note
This project is intended for learning and portfolio demonstration. Configure secure production settings before deployment.
