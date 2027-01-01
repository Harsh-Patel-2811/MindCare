
from flask import Blueprint, request, jsonify, session, current_app
from db import get_db_connection

feedback_routes = Blueprint("feedback_routes", __name__)


# Student submits anonymous feedback
@feedback_routes.route("/submit", methods=["POST"])
def submit_feedback():

    data = request.get_json()

    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "Invalid request data"
        }), 400

    category = data.get("category", "General")
    message = data.get("message", "").strip()

    if not message:
        return jsonify({
            "status": "error",
            "message": "Feedback message is required"
        }), 400

    if len(message) > 5000:
        return jsonify({
            "status": "error",
            "message": "Feedback is too long"
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            INSERT INTO anonymous_feedback (category, message)
            VALUES (%s, %s)
        """, (category, message))

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Feedback submitted successfully!"
        }), 201

    except Exception:
        if connection:
            connection.rollback()

        current_app.logger.exception("Feedback submission failed")

        return jsonify({
            "status": "error",
            "message": "Unable to submit feedback"
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# Counsellor views anonymous feedback
@feedback_routes.route("/all", methods=["GET"])
def get_feedback():

    counsellor_id = session.get("counsellor_id")

    if not counsellor_id:
        return jsonify({
            "status": "error",
            "message": "Counsellor login required"
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                feedback_id,
                category,
                message,
                submitted_at
            FROM anonymous_feedback
            ORDER BY submitted_at DESC
        """)

        feedback = cursor.fetchall()

        return jsonify({
            "status": "success",
            "feedback": feedback
        }), 200

    except Exception:
        current_app.logger.exception("Feedback retrieval failed")

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve feedback"
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()
