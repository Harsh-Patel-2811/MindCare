
from flask import Blueprint, request, jsonify, session, current_app
from db import get_db_connection
import bcrypt
import mysql.connector

student_routes = Blueprint("student_routes", __name__)


# =====================================================
# GET REGISTERED COLLEGES
# PUBLIC - USED DURING STUDENT REGISTRATION
# =====================================================

@student_routes.route("/colleges", methods=["GET"])
def get_registered_colleges():

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT college_id, college_name
            FROM colleges
            ORDER BY college_name ASC
            """
        )

        colleges = cursor.fetchall()

        return jsonify({
            "status": "success",
            "total_colleges": len(colleges),
            "colleges": colleges
        }), 200

    except Exception:
        current_app.logger.exception("STUDENT REGISTRATION COLLEGES ERROR")

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve registered colleges."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# STUDENT REGISTRATION
# =====================================================

@student_routes.route("/register", methods=["POST"])
def register_student():

    data = request.get_json(silent=True)

    if data is None or not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "Invalid request data"
        }), 400

    required_fields = [
        "full_name",
        "email",
        "college_student_id",
        "college",
        "department",
        "year_of_study",
        "password"
    ]

    for field in required_fields:
        if not data.get(field) or not str(data[field]).strip():
            return jsonify({
                "status": "error",
                "message": f"{field} is required"
            }), 400

    password = data["password"]

    if not isinstance(password, str):
        return jsonify({
            "status": "error",
            "message": "Invalid password."
        }), 400

    if len(password) < 8:
        return jsonify({
            "status": "error",
            "message": "Password must contain at least 8 characters"
        }), 400

    college_name = str(data["college"]).strip()

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        # Verify that the selected college is registered.
        cursor.execute(
            """
            SELECT college_id, college_name
            FROM colleges
            WHERE LOWER(TRIM(college_name)) = LOWER(%s)
            """,
            (college_name,)
        )

        college = cursor.fetchone()

        if not college:
            return jsonify({
                "status": "error",
                "message": "Please select a registered college."
            }), 400

        # Always save the official registered college name.
        official_college_name = college["college_name"]

        password_hash = bcrypt.hashpw(
            password.encode("utf-8"),
            bcrypt.gensalt()
        ).decode("utf-8")

        query = """
            INSERT INTO students (
                full_name,
                email,
                college_student_id,
                password_hash,
                college,
                department,
                year_of_study
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """

        values = (
            data["full_name"].strip(),
            data["email"].strip().lower(),
            data["college_student_id"].strip(),
            password_hash,
            official_college_name,
            data["department"].strip(),
            data["year_of_study"].strip()
        )

        cursor.execute(query, values)
        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Student registered successfully!"
        }), 201

    except mysql.connector.IntegrityError:
        if connection:
            connection.rollback()

        return jsonify({
            "status": "error",
            "message": "Email or Student ID is already registered for this college."
        }), 409

    except Exception:
        if connection:
            connection.rollback()

        current_app.logger.exception("STUDENT REGISTRATION ERROR")

        return jsonify({
            "status": "error",
            "message": "Registration failed. Please try again."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# STUDENT LOGIN
# =====================================================

@student_routes.route("/login", methods=["POST"])
def login_student():

    data = request.get_json(silent=True)

    if not data or not data.get("email") or not data.get("password"):
        return jsonify({
            "status": "error",
            "message": "Email and password are required"
        }), 400

    email = data["email"].strip().lower()
    password = data["password"]

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT student_id, full_name, email, password_hash
            FROM students
            WHERE email = %s
        """

        cursor.execute(query, (email,))
        student = cursor.fetchone()

        if student is None:
            return jsonify({
                "status": "error",
                "message": "Invalid email or password"
            }), 401

        password_matches = bcrypt.checkpw(
            password.encode("utf-8"),
            student["password_hash"].encode("utf-8")
        )

        if not password_matches:
            return jsonify({
                "status": "error",
                "message": "Invalid email or password"
            }), 401

        session.permanent = True
        session["student_id"] = student["student_id"]
        session["full_name"] = student["full_name"]

        return jsonify({
            "status": "success",
            "message": "Login successful!",
            "student": {
                "student_id": student["student_id"],
                "full_name": student["full_name"],
                "email": student["email"]
            }
        }), 200

    except Exception:
        current_app.logger.exception("Student login failed")

        return jsonify({
            "status": "error",
            "message": "Login failed. Please try again."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# GET CURRENT STUDENT
# =====================================================

@student_routes.route("/me", methods=["GET"])
def get_current_student():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Not logged in"
        }), 401

    return jsonify({
        "status": "success",
        "student": {
            "student_id": student_id,
            "full_name": session.get("full_name")
        }
    }), 200


# =====================================================
# STUDENT LOGOUT
# =====================================================

@student_routes.route("/logout", methods=["POST"])
def logout_student():

    if not session.get("student_id"):
        return jsonify({
            "status": "error",
            "message": "Not logged in"
        }), 401

    session.clear()

    return jsonify({
        "status": "success",
        "message": "Logged out successfully"
    }), 200
