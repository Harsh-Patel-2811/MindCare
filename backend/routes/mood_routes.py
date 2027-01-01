from flask import Blueprint, request, jsonify, session, current_app
from db import get_db_connection
from datetime import date

mood_routes = Blueprint("mood_routes", __name__)


@mood_routes.route("/submit", methods=["POST"])
def submit_mood():

    # Check student login
    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please login first"
        }), 401

    data = request.get_json()

    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "Invalid request data"
        }), 400

    mood = data.get("mood")
    notes = data.get("notes", "")

    allowed_moods = [
        "Happy",
        "Good",
        "Okay",
        "Stressed",
        "Sad"
    ]

    if mood not in allowed_moods:
        return jsonify({
            "status": "error",
            "message": "Please select a valid mood"
        }), 400

    if not isinstance(notes, str):
        return jsonify({
            "status": "error",
            "message": "Invalid notes"
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        query = """
            INSERT INTO mood_checkins
            (student_id, mood, notes, checkin_date)
            VALUES (%s, %s, %s, %s)
        """

        values = (
            student_id,
            mood,
            notes.strip(),
            date.today()
        )

        cursor.execute(query, values)
        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Mood check-in saved successfully!"
        }), 201

    except Exception:
        if connection:
            connection.rollback()

        current_app.logger.exception("Mood check-in failed")

        return jsonify({
            "status": "error",
            "message": "Unable to save mood check-in"
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()

@mood_routes.route("/history", methods=["GET"])
def get_mood_history():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please login first"
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT checkin_id, mood, notes, checkin_date, created_at
            FROM mood_checkins
            WHERE student_id = %s
            ORDER BY checkin_date DESC, created_at DESC
        """

        cursor.execute(query, (student_id,))
        records = cursor.fetchall()

        return jsonify({
            "status": "success",
            "mood_history": records
        }), 200

    except Exception:
        current_app.logger.exception("Mood history retrieval failed")

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve mood history"
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()