from flask import Blueprint, request, jsonify, session, current_app
from db import get_db_connection

stress_routes = Blueprint("stress_routes", __name__)

@stress_routes.route("/submit", methods=["POST"])
def submit_stress_assessment():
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

    required_fields = [
        "workload_level",
        "time_management",
        "exam_pressure",
        "rest_satisfaction",
        "overall_wellbeing"
    ]

    for field in required_fields:
        if not data.get(field):
            return jsonify({
                "status": "error",
                "message": f"{field} is required"
            }), 400

    allowed_answers = {
        "workload_level": [
            "Never", "Sometimes", "Often", "Very often"
        ],
        "time_management": [
            "Very easy", "Easy", "Difficult", "Very difficult"
        ],
        "exam_pressure": [
            "Never", "Sometimes", "Often", "Very often"
        ],
        "rest_satisfaction": [
            "Always", "Usually", "Sometimes", "Rarely"
        ],
        "overall_wellbeing": [
            "Very good", "Good", "Okay", "Not very good"
        ]
    }

    for field, options in allowed_answers.items():
        if data[field] not in options:
            return jsonify({
                "status": "error",
                "message": f"Invalid answer for {field}"
            }), 400

        scores = {
        "workload_level": {
            "Never": 0,
            "Sometimes": 1,
            "Often": 2,
            "Very often": 3
        },
        "time_management": {
            "Very easy": 0,
            "Easy": 1,
            "Difficult": 2,
            "Very difficult": 3
        },
        "exam_pressure": {
            "Never": 0,
            "Sometimes": 1,
            "Often": 2,
            "Very often": 3
        },
        "rest_satisfaction": {
            "Always": 0,
            "Usually": 1,
            "Sometimes": 2,
            "Rarely": 3
        },
        "overall_wellbeing": {
            "Very good": 0,
            "Good": 1,
            "Okay": 2,
            "Not very good": 3
        }
    }

    total_score = sum(
        scores[field][data[field]]
        for field in required_fields
    )

    if total_score <= 4:
        stress_level = "Low"
    elif total_score <= 9:
        stress_level = "Moderate"
    else:
        stress_level = "High"

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        query = """
            INSERT INTO stress_assessments (
                student_id,
                workload_level,
                time_management,
                exam_pressure,
                rest_satisfaction,
                overall_wellbeing,
                stress_level
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """

        values = (
            student_id,
            data["workload_level"],
            data["time_management"],
            data["exam_pressure"],
            data["rest_satisfaction"],
            data["overall_wellbeing"],
            stress_level
        )

        cursor.execute(query, values)
        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Assessment saved successfully!",
            "stress_level": stress_level
        }), 201

    except Exception:
        if connection:
            connection.rollback()

        current_app.logger.exception("Stress assessment submission failed")

        return jsonify({
            "status": "error",
            "message": "Unable to save assessment. Please try again."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()

@stress_routes.route("/history", methods=["GET"])
def get_stress_history():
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
            SELECT
                assessment_id,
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
        """

        cursor.execute(query, (student_id,))
        records = cursor.fetchall()

        return jsonify({
            "status": "success",
            "history": records
        }), 200

    except Exception:
        current_app.logger.exception(
            "Stress history retrieval failed"
        )

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve stress history"
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()

@stress_routes.route("/analysis", methods=["GET"])
def get_stress_analysis():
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

        # Get the latest stress assessment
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

        # Get the latest 7 mood check-ins
        cursor.execute("""
            SELECT mood, checkin_date
            FROM mood_checkins
            WHERE student_id = %s
            ORDER BY checkin_date DESC, created_at DESC
            LIMIT 7
        """, (student_id,))

        moods = cursor.fetchall()

        return jsonify({
            "status": "success",
            "assessment": assessment,
            "moods": moods
        }), 200

    except Exception:
        current_app.logger.exception("AI analysis retrieval failed")

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve analysis data"
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()