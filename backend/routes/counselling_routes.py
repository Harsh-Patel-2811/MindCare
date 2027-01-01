
from flask import Blueprint, request, jsonify, session, current_app
from db import get_db_connection
import bcrypt
import secrets
import uuid


counselling_routes = Blueprint("counselling_routes", __name__)


# =====================================================
# HELPER FUNCTIONS
# =====================================================

def close_db(cursor, connection):
    if cursor:
        cursor.close()

    if connection and connection.is_connected():
        connection.close()


def validate_message(message):
    return (
        isinstance(message, str)
        and bool(message.strip())
        and len(message.strip()) <= 5000
    )


def get_student_request(cursor, public_id, access_code):
    """Find a request and verify its secret access code."""

    cursor.execute(
        """
        SELECT request_id, public_id, access_code_hash, subject, status
        FROM counselling_requests
        WHERE public_id = %s
        """,
        (public_id,)
    )

    counselling_request = cursor.fetchone()

    if not counselling_request:
        return None

    try:
        stored_hash = counselling_request["access_code_hash"]

        if isinstance(stored_hash, str):
            stored_hash = stored_hash.encode("utf-8")

        valid_code = bcrypt.checkpw(
            access_code.encode("utf-8"),
            stored_hash
        )

    except (ValueError, TypeError, AttributeError):
        return None

    return counselling_request if valid_code else None


# =====================================================
# STUDENT: SUBMIT AN ANONYMOUS COUNSELLING REQUEST
# STUDENT SELECTS THE COUNSELLOR
# =====================================================

@counselling_routes.route("/requests", methods=["POST"])
def create_counselling_request():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in to submit a counselling request."
        }), 401

    data = request.get_json(silent=True) or {}

    subject = data.get("subject", "")
    message = data.get("message", "")
    selected_counsellor_id = data.get("counsellor_id")

    # Validate selected counsellor
    if (
        isinstance(selected_counsellor_id, bool)
        or not isinstance(selected_counsellor_id, int)
        or selected_counsellor_id <= 0
    ):
        return jsonify({
            "status": "error",
            "message": "Please select a valid counsellor."
        }), 400

    # Validate subject
    if not isinstance(subject, str) or not subject.strip():
        return jsonify({
            "status": "error",
            "message": "Please enter a subject."
        }), 400

    subject = subject.strip()

    if len(subject) > 200:
        return jsonify({
            "status": "error",
            "message": "Subject must be 200 characters or fewer."
        }), 400

    # Validate message
    if not validate_message(message):
        return jsonify({
            "status": "error",
            "message": (
                "Message is required and must be "
                "5000 characters or fewer."
            )
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        connection.start_transaction()

        # ---------------------------------------------
        # GET STUDENT COLLEGE
        # ---------------------------------------------

        cursor.execute(
            """
            SELECT college
            FROM students
            WHERE student_id = %s
            """,
            (student_id,)
        )

        student = cursor.fetchone()

        if not student or not student["college"]:
            connection.rollback()

            return jsonify({
                "status": "error",
                "message": (
                    "Your college information is unavailable. "
                    "Please contact support."
                )
            }), 400

        college = student["college"]

        # ---------------------------------------------
        # VERIFY SELECTED COUNSELLOR
        # Must belong to same college, be active,
        # and be accepting new requests.
        #
        # Online/offline status does NOT block a request.
        # ---------------------------------------------

        cursor.execute(
            """
            SELECT
                counsellor_id,
                full_name,
                is_active,
                is_available
            FROM counsellors
            WHERE counsellor_id = %s
              AND college = %s
            FOR UPDATE
            """,
            (selected_counsellor_id, college)
        )

        counsellor = cursor.fetchone()

        if not counsellor:
            connection.rollback()

            return jsonify({
                "status": "error",
                "message": (
                    "The selected counsellor does not belong "
                    "to your college or could not be found."
                )
            }), 404

        if not counsellor["is_active"]:
            connection.rollback()

            return jsonify({
                "status": "error",
                "message": (
                    "This counsellor account is currently inactive. "
                    "Please select another counsellor."
                )
            }), 400

        if not counsellor["is_available"]:
            connection.rollback()

            return jsonify({
                "status": "error",
                "message": (
                    "This counsellor is not accepting new requests "
                    "at the moment. Please select another counsellor."
                )
            }), 400

        # ---------------------------------------------
        # GENERATE ANONYMOUS REQUEST DETAILS
        # ---------------------------------------------

        public_id = str(uuid.uuid4())

        access_code = secrets.token_urlsafe(24)

        access_code_hash = bcrypt.hashpw(
            access_code.encode("utf-8"),
            bcrypt.gensalt()
        ).decode("utf-8")

        # ---------------------------------------------
        # SAVE REQUEST FOR SELECTED COUNSELLOR
        # ---------------------------------------------

        cursor.execute(
            """
            INSERT INTO counselling_requests (
                public_id,
                access_code_hash,
                college,
                counsellor_id,
                subject,
                message
            )
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (
                public_id,
                access_code_hash,
                college,
                selected_counsellor_id,
                subject,
                message.strip()
            )
        )

        internal_request_id = cursor.lastrowid

        # Save initial student message
        cursor.execute(
            """
            INSERT INTO counselling_messages (
                request_id,
                sender_type,
                message
            )
            VALUES (%s, 'Student', %s)
            """,
            (
                internal_request_id,
                message.strip()
            )
        )

        connection.commit()

        return jsonify({
            "status": "success",
            "message": (
                "Your anonymous counselling request has "
                "been submitted successfully."
            ),
            "request": {
                "public_id": public_id,
                "access_code": access_code,
                "subject": subject,
                "status": "Pending",
                "counsellor_id": selected_counsellor_id,
                "counsellor_name": counsellor["full_name"]
            }
        }), 201

    except Exception:
        if connection:
            connection.rollback()

        current_app.logger.exception(
            "Anonymous counselling request creation failed"
        )

        return jsonify({
            "status": "error",
            "message": "Unable to submit your counselling request."
        }), 500

    finally:
        close_db(cursor, connection)


# =====================================================
# STUDENT: VIEW THEIR PRIVATE CONVERSATION
# =====================================================

@counselling_routes.route("/conversation", methods=["POST"])
def get_student_conversation():

    data = request.get_json(silent=True) or {}

    public_id = data.get("public_id", "")
    access_code = data.get("access_code", "")

    if not isinstance(public_id, str) or not isinstance(access_code, str):
        return jsonify({
            "status": "error",
            "message": "Request ID and access code are required."
        }), 400

    if not public_id.strip() or not access_code.strip():
        return jsonify({
            "status": "error",
            "message": "Request ID and access code are required."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        counselling_request = get_student_request(
            cursor,
            public_id.strip(),
            access_code.strip()
        )

        if not counselling_request:
            return jsonify({
                "status": "error",
                "message": "Invalid Request ID or access code."
            }), 401

        if counselling_request["status"] == "Resolved":
            return jsonify({
                "status": "error",
                "message": (
                    "This conversation is closed and no longer available."
                )
            }), 404

        cursor.execute(
            """
            SELECT sender_type, message, sent_at
            FROM counselling_messages
            WHERE request_id = %s
            ORDER BY sent_at ASC, message_id ASC
            """,
            (counselling_request["request_id"],)
        )

        messages = cursor.fetchall()

        return jsonify({
            "status": "success",
            "request": {
                "public_id": counselling_request["public_id"],
                "subject": counselling_request["subject"],
                "status": counselling_request["status"]
            },
            "messages": messages
        }), 200

    except Exception:
        current_app.logger.exception(
            "Student counselling conversation retrieval failed"
        )

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve your conversation."
        }), 500

    finally:
        close_db(cursor, connection)


# =====================================================
# STUDENT: SEND A PRIVATE MESSAGE
# =====================================================

@counselling_routes.route("/conversation/message", methods=["POST"])
def student_send_message():

    data = request.get_json(silent=True) or {}

    public_id = data.get("public_id", "")
    access_code = data.get("access_code", "")
    message = data.get("message", "")

    if not isinstance(public_id, str) or not isinstance(access_code, str):
        return jsonify({
            "status": "error",
            "message": "Request ID and access code are required."
        }), 400

    if not validate_message(message):
        return jsonify({
            "status": "error",
            "message": (
                "Message is required and must be "
                "5000 characters or fewer."
            )
        }), 400

    if not public_id.strip() or not access_code.strip():
        return jsonify({
            "status": "error",
            "message": "Request ID and access code are required."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        connection.start_transaction()

        counselling_request = get_student_request(
            cursor,
            public_id.strip(),
            access_code.strip()
        )

        if not counselling_request:
            connection.rollback()

            return jsonify({
                "status": "error",
                "message": "Invalid Request ID or access code."
            }), 401

        if counselling_request["status"] == "Resolved":
            connection.rollback()

            return jsonify({
                "status": "error",
                "message": (
                    "This request has been resolved and is closed."
                )
            }), 400

        cursor.execute(
            """
            INSERT INTO counselling_messages (
                request_id,
                sender_type,
                message
            )
            VALUES (%s, 'Student', %s)
            """,
            (
                counselling_request["request_id"],
                message.strip()
            )
        )

        # Reopen when the student needs further assistance
        cursor.execute(
            """
            UPDATE counselling_requests
            SET status = 'In Progress'
            WHERE request_id = %s
              AND status = 'Awaiting Student Confirmation'
            """,
            (counselling_request["request_id"],)
        )

        new_status = (
            "In Progress"
            if counselling_request["status"] == "Awaiting Student Confirmation"
            else counselling_request["status"]
        )

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Your message has been sent.",
            "request_status": new_status
        }), 201

    except Exception:
        if connection:
            connection.rollback()

        current_app.logger.exception(
            "Student counselling message failed"
        )

        return jsonify({
            "status": "error",
            "message": "Unable to send your message."
        }), 500

    finally:
        close_db(cursor, connection)


# =====================================================
# STUDENT: CONFIRM OR REJECT RESOLUTION
# =====================================================

@counselling_routes.route(
    "/conversation/confirm-resolution",
    methods=["POST"]
)
def student_confirm_resolution():

    data = request.get_json(silent=True) or {}

    public_id = data.get("public_id", "")
    access_code = data.get("access_code", "")
    resolved = data.get("resolved")

    if not isinstance(public_id, str) or not isinstance(access_code, str):
        return jsonify({
            "status": "error",
            "message": "Request ID and access code are required."
        }), 400

    if not public_id.strip() or not access_code.strip():
        return jsonify({
            "status": "error",
            "message": "Request ID and access code are required."
        }), 400

    if not isinstance(resolved, bool):
        return jsonify({
            "status": "error",
            "message": (
                "Please confirm whether your problem is resolved."
            )
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        connection.start_transaction()

        counselling_request = get_student_request(
            cursor,
            public_id.strip(),
            access_code.strip()
        )

        if not counselling_request:
            connection.rollback()

            return jsonify({
                "status": "error",
                "message": "Invalid Request ID or access code."
            }), 401

        if counselling_request["status"] != "Awaiting Student Confirmation":
            connection.rollback()

            return jsonify({
                "status": "error",
                "message": (
                    "This request is not awaiting resolution confirmation."
                )
            }), 400

        new_status = "Resolved" if resolved else "In Progress"

        cursor.execute(
            """
            UPDATE counselling_requests
            SET status = %s
            WHERE request_id = %s
              AND status = 'Awaiting Student Confirmation'
            """,
            (
                new_status,
                counselling_request["request_id"]
            )
        )

        connection.commit()

        return jsonify({
            "status": "success",
            "message": (
                "You have confirmed that your problem is resolved."
                if resolved
                else (
                    "Your request has been reopened. "
                    "The counsellor can continue helping you."
                )
            ),
            "request_status": new_status
        }), 200

    except Exception:
        if connection:
            connection.rollback()

        current_app.logger.exception(
            "Student resolution confirmation failed"
        )

        return jsonify({
            "status": "error",
            "message": "Unable to update your resolution confirmation."
        }), 500

    finally:
        close_db(cursor, connection)


# =====================================================
# COUNSELLOR: VIEW ASSIGNED REQUESTS
# =====================================================

@counselling_routes.route("/counsellor/requests", methods=["GET"])
def get_counsellor_requests():

    counsellor_id = session.get("counsellor_id")

    if not counsellor_id:
        return jsonify({
            "status": "error",
            "message": "Counsellor login required."
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                request_id,
                public_id,
                subject,
                message,
                status,
                created_at,
                updated_at
            FROM counselling_requests
            WHERE counsellor_id = %s
              AND status != 'Resolved'
            ORDER BY updated_at DESC
            """,
            (counsellor_id,)
        )

        requests_list = cursor.fetchall()

        return jsonify({
            "status": "success",
            "requests": requests_list
        }), 200

    except Exception:
        current_app.logger.exception(
            "Counsellor counselling request retrieval failed"
        )

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve counselling requests."
        }), 500

    finally:
        close_db(cursor, connection)


# =====================================================
# COUNSELLOR: VIEW ONE ASSIGNED CONVERSATION
# =====================================================

@counselling_routes.route(
    "/counsellor/requests/<public_id>",
    methods=["GET"]
)
def get_counsellor_conversation(public_id):

    counsellor_id = session.get("counsellor_id")

    if not counsellor_id:
        return jsonify({
            "status": "error",
            "message": "Counsellor login required."
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                request_id,
                public_id,
                subject,
                message,
                status,
                created_at,
                updated_at
            FROM counselling_requests
            WHERE public_id = %s
              AND counsellor_id = %s
              AND status != 'Resolved'
            """,
            (public_id, counsellor_id)
        )

        counselling_request = cursor.fetchone()

        if not counselling_request:
            return jsonify({
                "status": "error",
                "message": (
                    "Request not found or no longer available."
                )
            }), 404

        cursor.execute(
            """
            SELECT sender_type, message, sent_at
            FROM counselling_messages
            WHERE request_id = %s
            ORDER BY sent_at ASC, message_id ASC
            """,
            (counselling_request["request_id"],)
        )

        messages = cursor.fetchall()

        return jsonify({
            "status": "success",
            "request": counselling_request,
            "messages": messages
        }), 200

    except Exception:
        current_app.logger.exception(
            "Counsellor conversation retrieval failed"
        )

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve this conversation."
        }), 500

    finally:
        close_db(cursor, connection)


# =====================================================
# COUNSELLOR: REPLY TO AN ASSIGNED REQUEST
# =====================================================

@counselling_routes.route(
    "/counsellor/requests/<public_id>/message",
    methods=["POST"]
)
def counsellor_send_message(public_id):

    counsellor_id = session.get("counsellor_id")

    if not counsellor_id:
        return jsonify({
            "status": "error",
            "message": "Counsellor login required."
        }), 401

    data = request.get_json(silent=True) or {}
    message = data.get("message", "")

    if not validate_message(message):
        return jsonify({
            "status": "error",
            "message": (
                "Message is required and must be "
                "5000 characters or fewer."
            )
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        connection.start_transaction()

        cursor.execute(
            """
            SELECT request_id, status
            FROM counselling_requests
            WHERE public_id = %s
              AND counsellor_id = %s
              AND status != 'Resolved'
            FOR UPDATE
            """,
            (public_id, counsellor_id)
        )

        counselling_request = cursor.fetchone()

        if not counselling_request:
            connection.rollback()

            return jsonify({
                "status": "error",
                "message": (
                    "Request not found or no longer available."
                )
            }), 404

        cursor.execute(
            """
            INSERT INTO counselling_messages (
                request_id,
                sender_type,
                message
            )
            VALUES (%s, 'Counsellor', %s)
            """,
            (
                counselling_request["request_id"],
                message.strip()
            )
        )

        cursor.execute(
            """
            UPDATE counselling_requests
            SET status = 'In Progress'
            WHERE request_id = %s
            """,
            (counselling_request["request_id"],)
        )

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Your reply has been sent."
        }), 201

    except Exception:
        if connection:
            connection.rollback()

        current_app.logger.exception(
            "Counsellor reply failed"
        )

        return jsonify({
            "status": "error",
            "message": "Unable to send your reply."
        }), 500

    finally:
        close_db(cursor, connection)


# =====================================================
# COUNSELLOR: UPDATE REQUEST STATUS
# =====================================================

@counselling_routes.route(
    "/counsellor/requests/<public_id>/status",
    methods=["PATCH"]
)
def update_counselling_status(public_id):

    counsellor_id = session.get("counsellor_id")

    if not counsellor_id:
        return jsonify({
            "status": "error",
            "message": "Counsellor login required."
        }), 401

    data = request.get_json(silent=True) or {}
    new_status = data.get("status")

    allowed_statuses = [
        "Pending",
        "In Progress",
        "Resolved"
    ]

    if (
        not isinstance(new_status, str)
        or new_status not in allowed_statuses
    ):
        return jsonify({
            "status": "error",
            "message": "Invalid counselling request status."
        }), 400

    database_status = (
        "Awaiting Student Confirmation"
        if new_status == "Resolved"
        else new_status
    )

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            """
            UPDATE counselling_requests
            SET status = %s
            WHERE public_id = %s
              AND counsellor_id = %s
              AND status != 'Resolved'
            """,
            (
                database_status,
                public_id,
                counsellor_id
            )
        )

        if cursor.rowcount == 0:
            connection.rollback()

            return jsonify({
                "status": "error",
                "message": (
                    "Request not found, not assigned to you, "
                    "or already resolved."
                )
            }), 404

        connection.commit()

        return jsonify({
            "status": "success",
            "message": (
                "Resolution proposed. Waiting for student confirmation."
                if new_status == "Resolved"
                else "Counselling request status updated."
            ),
            "request_status": database_status
        }), 200

    except Exception:
        if connection:
            connection.rollback()

        current_app.logger.exception(
            "Counselling request status update failed"
        )

        return jsonify({
            "status": "error",
            "message": "Unable to update request status."
        }), 500

    finally:
        close_db(cursor, connection)
