
import json
import os

from datetime import timedelta
from flask import Flask, jsonify, request, session
from flask_cors import CORS
from dotenv import load_dotenv

from db import get_db_connection

from google import genai
from google.genai import types

from routes.counselling_routes import counselling_routes
from routes.feedback_routes import feedback_routes
from routes.counsellor_routes import counsellor_routes
from routes.exam_routes import exam_routes
from routes.task_routes import task_routes
from routes.sleep_routes import sleep_routes
from routes.student_routes import student_routes
from routes.mood_routes import mood_routes
from routes.stress_routes import stress_routes


# ==========================================
# LOAD ENVIRONMENT VARIABLES
# ==========================================

load_dotenv(
    dotenv_path=os.path.join(os.path.dirname(__file__), ".env"),
    override=True
)


# ==========================================
# FLASK CONFIGURATION
# ==========================================

app = Flask(__name__)

app.config["SECRET_KEY"] = os.getenv("SECRET_KEY")

app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_SECURE"] = False
app.config["PERMANENT_SESSION_LIFETIME"] = timedelta(hours=2)


# Allow communication with React frontend
CORS(
    app,
    supports_credentials=True,
    origins=["http://localhost:5173"]
)


# ==========================================
# REGISTER BLUEPRINTS
# ==========================================

app.register_blueprint(student_routes, url_prefix="/api/students")
app.register_blueprint(mood_routes, url_prefix="/api/moods")

app.register_blueprint(
    feedback_routes,
    url_prefix="/api/feedback"
)

app.register_blueprint(
    counselling_routes,
    url_prefix="/api/counselling"
)

app.register_blueprint(stress_routes, url_prefix="/api/stress")

app.register_blueprint(
    counsellor_routes,
    url_prefix="/api/counsellors"
)

app.register_blueprint(task_routes, url_prefix="/api/tasks")
app.register_blueprint(exam_routes, url_prefix="/api/exams")
app.register_blueprint(sleep_routes, url_prefix="/api/sleep")


# ==========================================
# ROUTE DEBUGGING INFORMATION
# ==========================================

print("COUNSELLOR ROUTES:")

for rule in app.url_map.iter_rules():
    if "counsellor" in rule.rule:
        print(rule.rule, rule.methods)

print("EXAM BLUEPRINT REGISTERED:", "exam_routes" in app.blueprints)

print("EXAM URLS:")

for rule in app.url_map.iter_rules():
    if "exam" in rule.rule:
        print(rule.rule, rule.methods)


# ==========================================
# HOME ROUTE
# ==========================================

@app.route("/")
def home():

    return jsonify({
        "message": "Welcome to MindCare Backend!",
        "status": "Backend is running successfully"
    })


# ==========================================
# HEALTH CHECK
# ==========================================

@app.route("/api/health")
def health():

    return jsonify({
        "status": "success",
        "message": "MindCare API is working!"
    })


# ==========================================
# TEST MYSQL DATABASE CONNECTION
# ==========================================

@app.route("/api/db-test")
def db_test():

    connection = None

    try:

        connection = get_db_connection()

        cursor = connection.cursor()
        cursor.execute("SELECT DATABASE()")

        database_name = cursor.fetchone()[0]

        cursor.close()

        return jsonify({
            "status": "success",
            "message": "Database connected successfully!",
            "database": database_name
        })

    except Exception:

        app.logger.exception("Database connection test failed")

        return jsonify({
            "status": "error",
            "message": "Database connection failed"
        }), 500

    finally:

        if connection and connection.is_connected():
            connection.close()


# ==========================================
# GEMINI AI PERSONALIZED RECOMMENDATIONS
# ==========================================

@app.route("/api/ai/recommendations", methods=["GET"])
def ai_recommendations():

    connection = None
    cursor = None

    try:

        student_id = session.get("student_id")

        if not student_id:

            return jsonify({
                "status": "error",
                "message": "Please login first."
            }), 401

        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:

            app.logger.error("Gemini API key is missing.")

            return jsonify({
                "status": "error",
                "message": "AI service is not configured."
            }), 500

        # Connect to database
        connection = get_db_connection()

        cursor = connection.cursor(dictionary=True)

        # Get latest stress assessment
        cursor.execute("""
            SELECT
                workload_level,
                time_management,
                exam_pressure,
                rest_satisfaction,
                overall_wellbeing,
                stress_level,
                assessment_date
            FROM stress_assessments
            WHERE student_id = %s
            ORDER BY assessment_date DESC, assessment_id DESC
            LIMIT 1
        """, (student_id,))

        assessment = cursor.fetchone()

        # Get latest seven mood check-ins
        cursor.execute("""
            SELECT
                mood,
                notes,
                checkin_date
            FROM mood_checkins
            WHERE student_id = %s
            ORDER BY checkin_date DESC, created_at DESC
            LIMIT 7
        """, (student_id,))

        moods = cursor.fetchall()

        # Check whether student has submitted information
        if not assessment and not moods:

            return jsonify({
                "status": "success",
                "has_data": False,
                "message": "Complete a mood check-in or stress assessment to receive personalised recommendations.",
                "recommendations": []
            }), 200

        # Prepare student information
        student_information = {
            "latest_stress_assessment": assessment,
            "recent_mood_checkins": moods
        }

        # Convert database information into text
        student_context = json.dumps(
            student_information,
            default=str,
            ensure_ascii=False
        )

        # Connect to Gemini
        client = genai.Client(api_key=api_key)

        response = client.models.generate_content(

            model=os.getenv(
                "GEMINI_MODEL",
                "gemini-3.8-flash"
            ),

            contents=f"""
            Analyse the following real student well-being information.

            STUDENT INFORMATION:
            {student_context}

            Generate 4 to 6 personalised recommendations.

            Requirements:

            1. Consider the latest stress assessment, if available.
            2. Consider the latest mood and patterns across recent
               mood check-ins, if available.
            3. Give greater importance to recent information.
            4. Identify practical areas where the student may need support.
            5. If information is missing, do not invent it.
            6. Avoid repeating generic recommendations unnecessarily.
            7. Generate different suggestions when the student's
               mood or assessment information changes.
            8. Suggestions must be realistic, supportive and
               appropriate for students.
            9. Never diagnose a medical or mental health condition.
            10. Do not shame, pressure or judge the student.
            11. Do not suggest restrictive routines or excessive studying.
            12. Do not expose private student information.
            13. When stress is high, include at least one practical
                relaxation activity, such as guided breathing or meditation.
            14. When stress is moderate, balance study suggestions
                with suitable relaxation activities.
            15. When stress is low, encourage maintaining healthy
                study and well-being habits.
            16. Make relaxation recommendations actionable and
                suitable for the student's situation.

            ACTION VALUES:

            Each recommendation must contain an "action" field.

            Use only these exact values:

            - "breathing"
            - "meditation"
            - "sounds"
            - "break"
            - "nature"
            - "reflection"

            Match the action to the recommendation.

            For study organisation recommendations, use "break"
            when a study break is appropriate.

            Do not invent other action values.

            Return ONLY valid JSON in this exact structure:

            {{
                "summary": "A short supportive explanation of the student's current situation.",
                "recommendations": [
                    {{
                        "emoji": "🧘",
                        "title": "Recommendation title",
                        "description": "Practical explanation of what the student can try.",
                        "category": "Relaxation",
                        "action": "breathing"
                    }}
                ],
                "reminder": "A short supportive reminder for the student."
            }}
            """,

            config=types.GenerateContentConfig(
                temperature=0.8,
                max_output_tokens=1200,
                response_mime_type="application/json"
            )
        )

        # Check Gemini response
        if not response.text:

            raise ValueError("Gemini returned an empty response.")

        # Convert Gemini response into JSON
        result = json.loads(response.text)

        recommendations = result.get("recommendations", [])

        if not isinstance(recommendations, list):

            raise ValueError("Invalid recommendations format.")

        if not recommendations:

            raise ValueError("Gemini returned no recommendations.")

        # Allowed Relaxation Centre actions
        allowed_actions = {
            "breathing",
            "meditation",
            "sounds",
            "break",
            "nature",
            "reflection"
        }

        # Validate and clean recommendations
        cleaned_recommendations = []

        for item in recommendations:

            if not isinstance(item, dict):
                continue

            action = item.get("action")

            if action not in allowed_actions:
                action = None

            cleaned_recommendations.append({
                "emoji": item.get("emoji", "🌿"),
                "title": item.get("title", "Well-being Recommendation"),
                "description": item.get("description", ""),
                "category": item.get("category", "Well-being"),
                "action": action
            })

        if not cleaned_recommendations:

            raise ValueError("No valid recommendations were generated.")

        return jsonify({

            "status": "success",

            "has_data": True,

            "summary": result.get("summary", ""),

            "recommendations": cleaned_recommendations,

            "reminder": result.get("reminder", "")

        }), 200

    except Exception:

        app.logger.exception(
            "AI personalized recommendations failed."
        )

        return jsonify({

            "status": "error",

            "message": "Unable to generate AI recommendations right now. Please try again."

        }), 500

    finally:

        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# ==========================================
# GEMINI AI ASSISTANT
# ==========================================

@app.route("/api/ai/chat", methods=["POST"])
def ai_chat():

    try:

        data = request.get_json(silent=True) or {}

        message = data.get("message", "").strip()

        if not message:

            return jsonify({
                "status": "error",
                "message": "Please enter a message."
            }), 400

        if len(message) > 2000:

            return jsonify({
                "status": "error",
                "message": "Message is too long. Please use fewer than 2000 characters."
            }), 400

        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:

            app.logger.error("Gemini API key is missing.")

            return jsonify({
                "status": "error",
                "message": "AI service is not configured."
            }), 500

        # Read recent conversation history
        history = data.get("history", [])

        if not isinstance(history, list):
            history = []

        history = history[-10:]

        contents = []

        for item in history:

            if not isinstance(item, dict):
                continue

            role = item.get("sender")

            text = item.get("text", "")

            if role not in ["student", "ai"]:
                continue

            if not isinstance(text, str) or not text.strip():
                continue

            if len(text) > 2000:
                continue

            contents.append(
                types.Content(
                    role="user" if role == "student" else "model",
                    parts=[types.Part(text=text)]
                )
            )

        # Add latest student message
        contents.append(
            types.Content(
                role="user",
                parts=[types.Part(text=message)]
            )
        )

        # Connect to Gemini
        client = genai.Client(api_key=api_key)

        response = client.models.generate_content(

            model=os.getenv(
                "GEMINI_MODEL",
                "gemini-3.8-flash"
            ),

            contents=contents,

            config=types.GenerateContentConfig(

                system_instruction="""
                You are MindCare, a supportive student well-being assistant.

                Your responsibilities:

                - Understand the student's message naturally.
                - Respond conversationally and respectfully.
                - Help with academic pressure, study difficulties,
                  everyday stress and general well-being.
                - Offer practical, manageable suggestions.
                - Ask helpful follow-up questions when appropriate.
                - Respond in the language used by the student:
                  English, Hindi or Gujarati.
                - Do not diagnose medical or mental health conditions.
                - Do not claim to be a doctor, therapist or counsellor.
                - Do not prescribe medication or treatment.
                - Do not encourage secrecy about serious safety concerns.
                - For serious concerns, encourage the student to speak
                  with a trusted adult or qualified counsellor.
                - If a student may be in immediate danger, encourage
                  them to seek help from a trusted adult and local
                  emergency services immediately.
                - Keep responses clear, supportive and appropriate
                  for school and college students.
                """,

                temperature=0.7,

                max_output_tokens=500
            )
        )

        answer = response.text

        if not answer:

            raise ValueError("Gemini returned an empty response.")

        return jsonify({

            "status": "success",

            "reply": answer

        })

    except Exception:

        app.logger.exception("Gemini AI request failed.")

        return jsonify({

            "status": "error",

            "message": "Sorry, the AI assistant could not respond right now. Please try again."

        }), 500


# ==========================================
# START FLASK SERVER
# ==========================================

if __name__ == "__main__":

    app.run(debug=True, port=5000)
