
from flask import Blueprint, request, jsonify, session
from db import get_db_connection
from datetime import datetime

task_routes = Blueprint("task_routes", __name__)


# Add a new academic task
@task_routes.route("/add", methods=["POST"])
def add_task():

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

    task_name = data.get("task_name")
    subject = data.get("subject")
    deadline = data.get("deadline")
    priority = data.get("priority", "Medium")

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

    if not isinstance(subject, str) or not subject.strip():
        return jsonify({
            "status": "error",
            "message": "Subject is required."
        }), 400

    if len(subject.strip()) > 100:
        return jsonify({
            "status": "error",
            "message": "Subject name is too long."
        }), 400

    try:
        deadline_value = datetime.strptime(deadline, "%Y-%m-%d").date()
    except (ValueError, TypeError):
        return jsonify({
            "status": "error",
            "message": "Please provide a valid deadline."
        }), 400

    if priority not in ["Low", "Medium", "High"]:
        return jsonify({
            "status": "error",
            "message": "Invalid priority."
        }), 400

    connection = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO academic_tasks
            (student_id, task_name, subject, deadline, priority, status)
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (
                student_id,
                task_name.strip(),
                subject.strip(),
                deadline_value,
                priority,
                "Pending"
            )
        )

        connection.commit()
        cursor.close()

        return jsonify({
            "status": "success",
            "message": "Academic task added successfully!"
        }), 201

    except Exception:
        if connection:
            connection.rollback()

        return jsonify({
            "status": "error",
            "message": "Unable to add academic task."
        }), 500

    finally:
        if connection and connection.is_connected():
            connection.close()


# Get logged-in student's academic tasks
@task_routes.route("/history", methods=["GET"])
def get_tasks():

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
            SELECT task_id, task_name, subject, deadline,
                   priority, status
            FROM academic_tasks
            WHERE student_id = %s
            ORDER BY deadline ASC, created_at DESC
            """,
            (student_id,)
        )

        tasks = cursor.fetchall()
        cursor.close()

        for task in tasks:
            if task["deadline"]:
                task["deadline"] = task["deadline"].isoformat()

        return jsonify({
            "status": "success",
            "tasks": tasks
        })

    except Exception:
        return jsonify({
            "status": "error",
            "message": "Unable to retrieve academic tasks."
        }), 500

    finally:
        if connection and connection.is_connected():
            connection.close()


# Update task completion status
@task_routes.route("/update/<int:task_id>", methods=["PUT"])
def update_task(task_id):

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
            UPDATE academic_tasks
            SET status = %s
            WHERE task_id = %s AND student_id = %s
            """,
            (status, task_id, student_id)
        )

        updated = cursor.rowcount
        connection.commit()
        cursor.close()

        if updated == 0:
            return jsonify({
                "status": "error",
                "message": "Task not found or no change was needed."
            }), 404

        return jsonify({
            "status": "success",
            "message": "Task status updated successfully!"
        })

    except Exception:
        if connection:
            connection.rollback()

        return jsonify({
            "status": "error",
            "message": "Unable to update task."
        }), 500

    finally:
        if connection and connection.is_connected():
            connection.close()


# Delete an academic task
@task_routes.route("/delete/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):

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
            DELETE FROM academic_tasks
            WHERE task_id = %s AND student_id = %s
            """,
            (task_id, student_id)
        )

        deleted = cursor.rowcount
        connection.commit()
        cursor.close()

        if deleted == 0:
            return jsonify({
                "status": "error",
                "message": "Task not found."
            }), 404

        return jsonify({
            "status": "success",
            "message": "Task deleted successfully!"
        })

    except Exception:
        if connection:
            connection.rollback()

        return jsonify({
            "status": "error",
            "message": "Unable to delete task."
        }), 500

    finally:
        if connection and connection.is_connected():
            connection.close()
