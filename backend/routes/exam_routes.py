
from flask import Blueprint, request, jsonify, session
from db import get_db_connection
from datetime import datetime

exam_routes = Blueprint("exam_routes", __name__)


# Add an exam plan
@exam_routes.route("/add", methods=["POST"])
def add_exam():
    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    data = request.get_json(silent=True) or {}

    exam_name = data.get("exam_name")
    exam_date = data.get("exam_date")

    if not isinstance(exam_name, str) or not exam_name.strip():
        return jsonify({
            "status": "error",
            "message": "Exam name is required."
        }), 400

    if len(exam_name.strip()) > 200:
        return jsonify({
            "status": "error",
            "message": "Exam name is too long."
        }), 400

    try:
        parsed_date = datetime.strptime(exam_date, "%Y-%m-%d").date()
        if parsed_date < datetime.now().date():
            raise ValueError
    except (ValueError, TypeError):
        return jsonify({
            "status": "error",
            "message": "Please enter a valid current or future exam date."
        }), 400

    connection = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO exam_plans (student_id, exam_name, exam_date)
            VALUES (%s, %s, %s)
            """,
            (student_id, exam_name.strip(), parsed_date)
        )

        exam_id = cursor.lastrowid
        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Exam plan added successfully!",
            "exam_id": exam_id
        }), 201

    except Exception:
        if connection and connection.is_connected():
            connection.rollback()

        return jsonify({
            "status": "error",
            "message": "Unable to save exam plan."
        }), 500

    finally:
        if connection and connection.is_connected():
            cursor.close()
            connection.close()


# Get student's exam plans
@exam_routes.route("/history", methods=["GET"])
def exam_history():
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
            SELECT exam_id, exam_name, exam_date
            FROM exam_plans
            WHERE student_id = %s
            ORDER BY exam_date ASC
            """,
            (student_id,)
        )

        exams = cursor.fetchall()

        for exam in exams:
            exam["exam_date"] = exam["exam_date"].isoformat()

        return jsonify({
            "status": "success",
            "exams": exams
        })

    except Exception:
        return jsonify({
            "status": "error",
            "message": "Unable to retrieve exam plans."
        }), 500

    finally:
        if connection and connection.is_connected():
            cursor.close()
            connection.close()


# Add a preparation task
@exam_routes.route("/<int:exam_id>/tasks/add", methods=["POST"])
def add_exam_task(exam_id):
    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    data = request.get_json(silent=True) or {}
    task_name = data.get("task_name")

    if not isinstance(task_name, str) or not task_name.strip():
        return jsonify({
            "status": "error",
            "message": "Task name is required."
        }), 400

    if len(task_name.strip()) > 200:
        return jsonify({
            "status": "error",
            "message": "Task name is too long."
        }), 400

    connection = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            """
            SELECT exam_id FROM exam_plans
            WHERE exam_id = %s AND student_id = %s
            """,
            (exam_id, student_id)
        )

        if not cursor.fetchone():
            return jsonify({
                "status": "error",
                "message": "Exam plan not found."
            }), 404

        cursor.execute(
            """
            INSERT INTO exam_tasks
            (exam_id, student_id, task_name, status)
            VALUES (%s, %s, %s, 'Pending')
            """,
            (exam_id, student_id, task_name.strip())
        )

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Preparation task added successfully!"
        }), 201

    except Exception:
        if connection and connection.is_connected():
            connection.rollback()

        return jsonify({
            "status": "error",
            "message": "Unable to add preparation task."
        }), 500

    finally:
        if connection and connection.is_connected():
            cursor.close()
            connection.close()


# Get preparation tasks for an exam
@exam_routes.route("/<int:exam_id>/tasks", methods=["GET"])
def get_exam_tasks(exam_id):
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
            SELECT task_id, task_name, status
            FROM exam_tasks
            WHERE exam_id = %s AND student_id = %s
            ORDER BY created_at DESC
            """,
            (exam_id, student_id)
        )

        tasks = cursor.fetchall()

        return jsonify({
            "status": "success",
            "tasks": tasks
        })

    except Exception:
        return jsonify({
            "status": "error",
            "message": "Unable to retrieve preparation tasks."
        }), 500

    finally:
        if connection and connection.is_connected():
            cursor.close()
            connection.close()


# Update task status
@exam_routes.route("/tasks/update/<int:task_id>", methods=["PUT"])
def update_exam_task(task_id):
    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    data = request.get_json(silent=True) or {}
    status = data.get("status")

    if status not in ["Pending", "Completed"]:
        return jsonify({
            "status": "error",
            "message": "Invalid task status."
        }), 400

    connection = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            """
            SELECT task_id FROM exam_tasks
            WHERE task_id = %s AND student_id = %s
            """,
            (task_id, student_id)
        )

        if not cursor.fetchone():
            return jsonify({
                "status": "error",
                "message": "Task not found."
            }), 404

        cursor.execute(
            """
            UPDATE exam_tasks
            SET status = %s
            WHERE task_id = %s AND student_id = %s
            """,
            (status, task_id, student_id)
        )

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Task updated successfully!"
        })

    except Exception:
        if connection and connection.is_connected():
            connection.rollback()

        return jsonify({
            "status": "error",
            "message": "Unable to update task."
        }), 500

    finally:
        if connection and connection.is_connected():
            cursor.close()
            connection.close()


# Delete preparation task
@exam_routes.route("/tasks/delete/<int:task_id>", methods=["DELETE"])
def delete_exam_task(task_id):
    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    connection = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            """
            DELETE FROM exam_tasks
            WHERE task_id = %s AND student_id = %s
            """,
            (task_id, student_id)
        )

        if cursor.rowcount == 0:
            return jsonify({
                "status": "error",
                "message": "Task not found."
            }), 404

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Task deleted successfully!"
        })

    except Exception:
        if connection and connection.is_connected():
            connection.rollback()

        return jsonify({
            "status": "error",
            "message": "Unable to delete task."
        }), 500

    finally:
        if connection and connection.is_connected():
            cursor.close()
            connection.close()
