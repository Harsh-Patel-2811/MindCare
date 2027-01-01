# MindCare – AI-Powered Student Stress Monitoring and Well-being Support System

MindCare is an AI-powered student well-being platform designed to help students monitor their stress, understand their emotional well-being, and access personalised support.

The system provides tools for mood tracking, stress assessment, AI-based analysis, relaxation activities, and counselling support through a student-friendly interface.

## 🎯 Project Objective

The main objective of MindCare is to support student well-being by providing a digital platform where students can track their emotional health, identify potential stress factors, and explore helpful resources.

## ✨ Features

### Student Panel
- Student registration and login.
- Personalised student dashboard.
- Daily mood check-ins.
- Mood history tracking.
- Stress assessment.
- AI-based stress analysis.
- Personalised well-being recommendations.
- AI-powered assistant for student support.
- Relaxation centre with guided activities.
- Sleep tracking.
- Academic workload management.
- Exam stress support mode.
- Anonymous feedback.
- Anonymous counselling requests.

### Counsellor Panel
- Secure counsellor login.
- Counsellor dashboard.
- Student counselling request management.
- Counsellor account management.
- Password change functionality.

## 🛠️ Technologies Used

**Frontend**
- React.js
- Vite
- JavaScript
- Tailwind CSS
- React Router

**Backend**
- Python
- Flask
- Flask-CORS
- REST APIs

**Database**
- MySQL

**AI Integration**
- Google Gemini API
- Python-based machine learning libraries

**Development Tools**
- Visual Studio Code
- Git
- GitHub

## 📁 Project Structure

```text
MindCare/
│
├── backend/
│   ├── routes/
│   ├── app.py
│   ├── db.py
│   ├── requirements.txt
│   └── .gitignore
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── student/
│   │   │   └── counsellor/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   └── index.css
│   └── package.json
│
└── .gitignore
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Harsh-Patel-2811/MindCare.git
cd MindCare
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside the `backend` folder and configure your own credentials:

```env
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=mindcare_db
DB_PORT=3306

SECRET_KEY=your_flask_secret_key

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_supported_gemini_model
```

Make sure MySQL is running and the required MindCare database tables have been created.

Start the Flask backend using the project's configured startup command.

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173/
```

## 🔐 Security and Privacy

- API keys and database credentials are stored in environment variables.
- Environment files are excluded from Git using `.gitignore`.
- Never publish passwords, API keys, or private student information.
- This repository is currently intended for demonstration and development purposes.

## 🚧 Project Status

**Development Status:** Active Development

MindCare is currently being developed and tested as a demonstration project. Additional improvements to security, privacy, testing, and deployment are planned before any real-world student use.

## 👨‍💻 Author

**Harsh Patel**

GitHub: [Harsh-Patel-2811](https://github.com/Harsh-Patel-2811)

## 📄 License

This project is currently shared for educational and demonstration purposes. No formal open-source licence has been added yet.
