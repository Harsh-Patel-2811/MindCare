
from flask import Blueprint, request, jsonify, session
from db import get_db_connection
from datetime import datetime, date

sleep_routes = Blueprint("sleep_routes", __name__)


@sleep_routes.route("/submit", methods=["POST"])
def submit_sleep():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    data = request.get_json()

    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "Invalid request data."
        }), 400

    bedtime = data.get("bedtime")
    wake_time = data.get("wake_time")
    sleep_quality = data.get("sleep_quality")

    if not all([bedtime, wake_time, sleep_quality]):
        return jsonify({
            "status": "error",
            "message": "Please provide all sleep details."
        }), 400

    try:
        bedtime_value = datetime.strptime(bedtime, "%H:%M").time()
        wake_time_value = datetime.strptime(wake_time, "%H:%M").time()
    except (ValueError, TypeError):
        return jsonify({
            "status": "error",
            "message": "Invalid time format."
        }), 400

    allowed_quality = ["Excellent", "Good", "Okay", "Poor"]

    if sleep_quality not in allowed_quality:
        return jsonify({
            "status": "error",
            "message": "Invalid sleep quality."
        }), 400

    connection = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO sleep_records
            (student_id, bedtime, wake_time, sleep_quality, sleep_date)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (
                student_id,
                bedtime_value,
                wake_time_value,
                sleep_quality,
                date.today()
            )
        )

        connection.commit()
        cursor.close()

        return jsonify({
            "status": "success",
            "message": "Sleep record saved successfully!"
        }), 201

    except Exception:
        if connection:
            connection.rollback()

        return jsonify({
            "status": "error",
            "message": "Unable to save sleep record."
        }), 500

    finally:
        if connection and connection.is_connected():
            connection.close()


@sleep_routes.route("/history", methods=["GET"])
def sleep_history():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    connection = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT sleep_id, bedtime, wake_time,
                   sleep_quality, sleep_date
            FROM sleep_records
            WHERE student_id = %s
            ORDER BY sleep_date DESC, created_at DESC
            """,
            (student_id,)
        )

        records = cursor.fetchall()
        cursor.close()

        for record in records:
            record["bedtime"] = str(record["bedtime"])[:5]
            record["wake_time"] = str(record["wake_time"])[:5]
            record["sleep_date"] = record["sleep_date"].isoformat()

        return jsonify({
            "status": "success",
            "records": records
        })

    except Exception:
        if connection:
            connection.rollback()

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve sleep history."
        }), 500

    finally:
        if connection and connection.is_connected():
            connection.close()
