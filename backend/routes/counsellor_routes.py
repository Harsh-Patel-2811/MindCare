from functools import wraps

from flask import Blueprint, request, jsonify, session, current_app
from db import get_db_connection
import bcrypt


counsellor_routes = Blueprint("counsellor_routes", __name__)


# =====================================================
# PASSWORD CHANGE PROTECTION
# =====================================================

def require_password_change_completed(function):

    @wraps(function)
    def wrapper(*args, **kwargs):

        counsellor_id = session.get("counsellor_id")

        if not counsellor_id:
            return jsonify({
                "status": "error",
                "message": "Please log in first."
            }), 401

        connection = None
        cursor = None

        try:
            connection = get_db_connection()
            cursor = connection.cursor(dictionary=True)

            cursor.execute(
                """
                SELECT must_change_password, is_active
                FROM counsellors
                WHERE counsellor_id = %s
                """,
                (counsellor_id,)
            )

            counsellor = cursor.fetchone()

            if not counsellor or not counsellor["is_active"]:
                session.clear()

                return jsonify({
                    "status": "error",
                    "message": "Account inactive or unavailable."
                }), 403

            if counsellor["must_change_password"]:
                session["must_change_password"] = True

                return jsonify({
                    "status": "error",
                    "must_change_password": True,
                    "message": "Please change your temporary password first."
                }), 403

            session["must_change_password"] = False

        except Exception:
            current_app.logger.exception(
                "COUNSELLOR PASSWORD VERIFICATION ERROR"
            )

            return jsonify({
                "status": "error",
                "message": "Unable to verify account security."
            }), 500

        finally:
            if cursor:
                cursor.close()

            if connection and connection.is_connected():
                connection.close()

        return function(*args, **kwargs)

    return wrapper


# =====================================================
# VERIFY HEAD COUNSELLOR
# =====================================================

def verify_head_counsellor(cursor, counsellor_id):

    cursor.execute(
        """
        SELECT counsellor_id, role, is_active
        FROM counsellors
        WHERE counsellor_id = %s
        """,
        (counsellor_id,)
    )

    head = cursor.fetchone()

    if not head or not head["is_active"]:
        return None

    if head["role"] != "head":
        return None

    return head


# =====================================================
# COUNSELLOR LOGIN
# =====================================================

@counsellor_routes.route("/login", methods=["POST"])
def login_counsellor():

    data = request.get_json(silent=True) or {}

    email = data.get("email")
    password = data.get("password")

    if not isinstance(email, str) or not isinstance(password, str):
        return jsonify({
            "status": "error",
            "message": "Email and password are required."
        }), 400

    if not email.strip() or not password:
        return jsonify({
            "status": "error",
            "message": "Email and password are required."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                counsellor_id,
                full_name,
                email,
                password_hash,
                college,
                is_active,
                role,
                is_available,
                must_change_password
            FROM counsellors
            WHERE email = %s
            """,
            (email.strip().lower(),)
        )

        counsellor = cursor.fetchone()

        if not counsellor:
            return jsonify({
                "status": "error",
                "message": "Invalid email or password."
            }), 401

        if not counsellor["is_active"]:
            return jsonify({
                "status": "error",
                "message": "This counsellor account is inactive."
            }), 403

        stored_hash = counsellor["password_hash"]

        if isinstance(stored_hash, str):
            stored_hash = stored_hash.encode("utf-8")

        if not bcrypt.checkpw(password.encode("utf-8"), stored_hash):
            return jsonify({
                "status": "error",
                "message": "Invalid email or password."
            }), 401

        cursor.execute(
            """
            UPDATE counsellors
            SET last_seen = NOW()
            WHERE counsellor_id = %s
            """,
            (counsellor["counsellor_id"],)
        )

        connection.commit()

        session.clear()
        session.permanent = True
        session["counsellor_id"] = counsellor["counsellor_id"]
        session["must_change_password"] = bool(
            counsellor["must_change_password"]
        )

        return jsonify({
            "status": "success",
            "message": "Counsellor login successful!",
            "counsellor": {
                "counsellor_id": counsellor["counsellor_id"],
                "full_name": counsellor["full_name"],
                "email": counsellor["email"],
                "college": counsellor["college"],
                "role": counsellor["role"],
                "is_available": bool(counsellor["is_available"]),
                "must_change_password": bool(
                    counsellor["must_change_password"]
                )
            }
        }), 200

    except Exception:
        if connection:
            connection.rollback()

        current_app.logger.exception("COUNSELLOR LOGIN ERROR")

        return jsonify({
            "status": "error",
            "message": "Unable to process counsellor login."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# GET LOGGED-IN COUNSELLOR
# =====================================================

@counsellor_routes.route("/me", methods=["GET"])
def get_current_counsellor():

    counsellor_id = session.get("counsellor_id")

    if not counsellor_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                counsellor_id,
                full_name,
                email,
                college,
                role,
                is_available,
                must_change_password
            FROM counsellors
            WHERE counsellor_id = %s
              AND is_active = 1
            """,
            (counsellor_id,)
        )

        counsellor = cursor.fetchone()

        if not counsellor:
            session.clear()

            return jsonify({
                "status": "error",
                "message": "Counsellor account not found or inactive."
            }), 401

        counsellor["is_available"] = bool(
            counsellor["is_available"]
        )

        counsellor["must_change_password"] = bool(
            counsellor["must_change_password"]
        )

        session["must_change_password"] = (
            counsellor["must_change_password"]
        )

        return jsonify({
            "status": "success",
            "counsellor": counsellor
        }), 200

    except Exception:
        current_app.logger.exception("COUNSELLOR DETAILS ERROR")

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve counsellor details."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# CHANGE TEMPORARY PASSWORD
# =====================================================

@counsellor_routes.route("/change-password", methods=["PUT"])
def change_counsellor_password():

    counsellor_id = session.get("counsellor_id")

    if not counsellor_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    data = request.get_json(silent=True) or {}

    current_password = data.get("current_password")
    new_password = data.get("new_password")
    confirm_password = data.get("confirm_password")

    if not all(isinstance(value, str) for value in [
        current_password,
        new_password,
        confirm_password
    ]):
        return jsonify({
            "status": "error",
            "message": "All password fields are required."
        }), 400

    if not current_password or not new_password or not confirm_password:
        return jsonify({
            "status": "error",
            "message": "All password fields are required."
        }), 400

    if new_password != confirm_password:
        return jsonify({
            "status": "error",
            "message": "New passwords do not match."
        }), 400

    if len(new_password) < 8:
        return jsonify({
            "status": "error",
            "message": "Password must contain at least 8 characters."
        }), 400

    if len(new_password.encode("utf-8")) > 72:
        return jsonify({
            "status": "error",
            "message": "Password is too long."
        }), 400

    if new_password == current_password:
        return jsonify({
            "status": "error",
            "message": "Choose a different password."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                password_hash,
                must_change_password,
                is_active
            FROM counsellors
            WHERE counsellor_id = %s
            """,
            (counsellor_id,)
        )

        counsellor = cursor.fetchone()

        if not counsellor or not counsellor["is_active"]:
            session.clear()

            return jsonify({
                "status": "error",
                "message": "Counsellor account is inactive or unavailable."
            }), 403

        stored_hash = counsellor["password_hash"]

        if isinstance(stored_hash, str):
            stored_hash = stored_hash.encode("utf-8")

        if not bcrypt.checkpw(
            current_password.encode("utf-8"),
            stored_hash
        ):
            return jsonify({
                "status": "error",
                "message": "Current password is incorrect."
            }), 401

        new_hash = bcrypt.hashpw(
            new_password.encode("utf-8"),
            bcrypt.gensalt()
        ).decode("utf-8")

        cursor.execute(
            """
            UPDATE counsellors
            SET password_hash = %s,
                must_change_password = 0
            WHERE counsellor_id = %s
            """,
            (new_hash, counsellor_id)
        )

        connection.commit()

        session["must_change_password"] = False

        return jsonify({
            "status": "success",
            "message": "Password changed successfully."
        }), 200

    except Exception:
        if connection:
            connection.rollback()

        current_app.logger.exception(
            "CHANGE COUNSELLOR PASSWORD ERROR"
        )

        return jsonify({
            "status": "error",
            "message": "Unable to change password."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# COUNSELLOR LOGOUT
# =====================================================

@counsellor_routes.route("/logout", methods=["POST"])
def logout_counsellor():

    counsellor_id = session.get("counsellor_id")

    connection = None
    cursor = None

    try:
        if counsellor_id:
            connection = get_db_connection()
            cursor = connection.cursor()

            cursor.execute(
                """
                UPDATE counsellors
                SET last_seen = NULL
                WHERE counsellor_id = %s
                """,
                (counsellor_id,)
            )

            connection.commit()

        session.clear()

        return jsonify({
            "status": "success",
            "message": "Counsellor logged out successfully."
        }), 200

    except Exception:
        if connection:
            connection.rollback()

        current_app.logger.exception("COUNSELLOR LOGOUT ERROR")

        return jsonify({
            "status": "error",
            "message": "Unable to log out."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# COUNSELLOR HEARTBEAT
# =====================================================

@counsellor_routes.route("/heartbeat", methods=["POST"])
@require_password_change_completed
def counsellor_heartbeat():

    counsellor_id = session.get("counsellor_id")

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            """
            UPDATE counsellors
            SET last_seen = NOW()
            WHERE counsellor_id = %s
              AND is_active = 1
            """,
            (counsellor_id,)
        )

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Online status updated."
        }), 200

    except Exception:
        if connection:
            connection.rollback()

        current_app.logger.exception("COUNSELLOR HEARTBEAT ERROR")

        return jsonify({
            "status": "error",
            "message": "Unable to update online status."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# UPDATE COUNSELLOR AVAILABILITY
# =====================================================

@counsellor_routes.route("/availability", methods=["PUT"])
@require_password_change_completed
def update_counsellor_availability():

    counsellor_id = session.get("counsellor_id")

    data = request.get_json(silent=True) or {}
    is_available = data.get("is_available")

    if type(is_available) is not bool:
        return jsonify({
            "status": "error",
            "message": "A valid availability status is required."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            """
            UPDATE counsellors
            SET is_available = %s
            WHERE counsellor_id = %s
              AND is_active = 1
            """,
            (1 if is_available else 0, counsellor_id)
        )

        if cursor.rowcount == 0:
            return jsonify({
                "status": "error",
                "message": "Counsellor account is unavailable."
            }), 403

        connection.commit()

        return jsonify({
            "status": "success",
            "is_available": is_available,
            "message": (
                "You are now accepting counselling requests."
                if is_available
                else "You are no longer accepting new requests."
            )
        }), 200

    except Exception:
        if connection:
            connection.rollback()

        current_app.logger.exception("COUNSELLOR AVAILABILITY ERROR")

        return jsonify({
            "status": "error",
            "message": "Unable to update availability."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# GET COUNSELLORS FOR STUDENT
# =====================================================

@counsellor_routes.route("/available", methods=["GET"])
def get_student_counsellors():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in as a student first."
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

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
            return jsonify({
                "status": "error",
                "message": "Student college not found."
            }), 404

        cursor.execute(
            """
            SELECT
                counsellor_id,
                full_name,
                is_available,
                CASE
                    WHEN last_seen >=
                        DATE_SUB(NOW(), INTERVAL 90 SECOND)
                    THEN 1
                    ELSE 0
                END AS is_online
            FROM counsellors
            WHERE college = %s
              AND is_active = 1
              AND role = 'regular'
            ORDER BY
                is_available DESC,
                is_online DESC,
                full_name ASC
            """,
            (student["college"],)
        )

        counsellors = cursor.fetchall()

        for counsellor in counsellors:
            counsellor["is_available"] = bool(
                counsellor["is_available"]
            )
            counsellor["is_online"] = bool(
                counsellor["is_online"]
            )

        return jsonify({
            "status": "success",
            "college": student["college"],
            "total_counsellors": len(counsellors),
            "counsellors": counsellors
        }), 200

    except Exception:
        current_app.logger.exception(
            "STUDENT COUNSELLOR LIST ERROR"
        )

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve counsellors."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# GET REGISTERED COLLEGES
# HEAD COUNSELLOR ONLY
# =====================================================

@counsellor_routes.route("/colleges", methods=["GET"])
@require_password_change_completed
def get_registered_colleges():

    counsellor_id = session.get("counsellor_id")

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        head = verify_head_counsellor(cursor, counsellor_id)

        if not head:
            return jsonify({
                "status": "error",
                "message": "Only the Main Counsellor can manage colleges."
            }), 403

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
        current_app.logger.exception("GET COLLEGES ERROR")

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve colleges."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# ADD NEW COLLEGE
# HEAD COUNSELLOR ONLY
# =====================================================

@counsellor_routes.route("/colleges", methods=["POST"])
@require_password_change_completed
def add_college():

    counsellor_id = session.get("counsellor_id")

    data = request.get_json(silent=True) or {}
    college_name = data.get("college_name")

    if not isinstance(college_name, str):
        return jsonify({
            "status": "error",
            "message": "College name is required."
        }), 400

    college_name = college_name.strip()

    if not college_name:
        return jsonify({
            "status": "error",
            "message": "College name is required."
        }), 400

    if len(college_name) > 150:
        return jsonify({
            "status": "error",
            "message": "College name is too long."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        head = verify_head_counsellor(cursor, counsellor_id)

        if not head:
            return jsonify({
                "status": "error",
                "message": "Only the Main Counsellor can add colleges."
            }), 403

        cursor.execute(
            """
            SELECT college_id, college_name
            FROM colleges
            WHERE LOWER(college_name) = LOWER(%s)
            """,
            (college_name,)
        )

        existing = cursor.fetchone()

        if existing:
            return jsonify({
                "status": "error",
                "message": "This college is already registered.",
                "college": existing
            }), 409

        cursor.execute(
            """
            INSERT INTO colleges (college_name)
            VALUES (%s)
            """,
            (college_name,)
        )

        college_id = cursor.lastrowid

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "College registered successfully.",
            "college": {
                "college_id": college_id,
                "college_name": college_name
            }
        }), 201

    except Exception:
        if connection:
            connection.rollback()

        current_app.logger.exception("ADD COLLEGE ERROR")

        return jsonify({
            "status": "error",
            "message": "Unable to add college."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# CREATE NEW COUNSELLOR
# HEAD COUNSELLOR ONLY
# =====================================================

@counsellor_routes.route("/create", methods=["POST"])
@require_password_change_completed
def create_counsellor():

    counsellor_id = session.get("counsellor_id")

    data = request.get_json(silent=True) or {}

    full_name = data.get("full_name")
    email = data.get("email")
    college_id = data.get("college_id")

    if not all(isinstance(value, str) for value in [
        full_name, email
    ]):
        return jsonify({
            "status": "error",
            "message": "Name and email are required."
        }), 400

    full_name = full_name.strip()
    email = email.strip().lower()

    if not full_name or not email:
        return jsonify({
            "status": "error",
            "message": "Name and email are required."
        }), 400

    if len(full_name) > 100 or len(email) > 150:
        return jsonify({
            "status": "error",
            "message": "Name or email is too long."
        }), 400

    # Email is used as the temporary password.
    # Bcrypt supports a maximum of 72 password bytes.
    if len(email.encode("utf-8")) > 72:
        return jsonify({
            "status": "error",
            "message": "This email address is too long to use as a temporary password."
        }), 400

    if isinstance(college_id, bool) or not isinstance(college_id, int):
        return jsonify({
            "status": "error",
            "message": "Please select a valid college."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        head = verify_head_counsellor(cursor, counsellor_id)

        if not head:
            return jsonify({
                "status": "error",
                "message": "Only the Main Counsellor can create accounts."
            }), 403

        # Verify selected college
        cursor.execute(
            """
            SELECT college_id, college_name
            FROM colleges
            WHERE college_id = %s
            """,
            (college_id,)
        )

        college = cursor.fetchone()

        if not college:
            return jsonify({
                "status": "error",
                "message": "Selected college is not registered."
            }), 404

        # Check duplicate email
        cursor.execute(
            """
            SELECT counsellor_id
            FROM counsellors
            WHERE email = %s
            """,
            (email,)
        )

        if cursor.fetchone():
            return jsonify({
                "status": "error",
                "message": "A counsellor with this email already exists."
            }), 409

        # Automatically use the counsellor's email as the temporary password.
        temporary_password = email

        password_hash = bcrypt.hashpw(
            temporary_password.encode("utf-8"),
            bcrypt.gensalt()
        ).decode("utf-8")

        # Create regular counsellor.
        # First login must require a password change.
        cursor.execute(
            """
            INSERT INTO counsellors (
                full_name,
                email,
                password_hash,
                college,
                role,
                is_active,
                is_available,
                must_change_password,
                last_seen
            )
            VALUES (%s, %s, %s, %s, 'regular', 1, 1, 1, NULL)
            """,
            (
                full_name,
                email,
                password_hash,
                college["college_name"]
            )
        )

        new_counsellor_id = cursor.lastrowid

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Counsellor account created successfully.",
            "counsellor": {
                "counsellor_id": new_counsellor_id,
                "full_name": full_name,
                "email": email,
                "college": college["college_name"],
                "college_id": college["college_id"],
                "role": "regular",
                "must_change_password": True
            }
        }), 201

    except Exception:
        if connection:
            connection.rollback()

        current_app.logger.exception("CREATE COUNSELLOR ERROR")

        return jsonify({
            "status": "error",
            "message": "Unable to create counsellor account."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# GET TOTAL STUDENTS
# =====================================================

@counsellor_routes.route("/student-count", methods=["GET"])
@require_password_change_completed
def get_college_student_count():

    counsellor_id = session.get("counsellor_id")

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT college
            FROM counsellors
            WHERE counsellor_id = %s
              AND is_active = 1
            """,
            (counsellor_id,)
        )

        counsellor = cursor.fetchone()

        if not counsellor or not counsellor["college"]:
            return jsonify({
                "status": "error",
                "message": "Counsellor college not found."
            }), 404

        cursor.execute(
            """
            SELECT COUNT(*) AS total_students
            FROM students
            WHERE college = %s
            """,
            (counsellor["college"],)
        )

        result = cursor.fetchone()

        return jsonify({
            "status": "success",
            "college": counsellor["college"],
            "total_students": result["total_students"]
        }), 200

    except Exception:
        current_app.logger.exception("STUDENT COUNT ERROR")

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve student count."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# GET ALL COUNSELLORS
# HEAD COUNSELLOR ONLY
# =====================================================

@counsellor_routes.route("/manage", methods=["GET"])
@require_password_change_completed
def get_all_counsellors():

    counsellor_id = session.get("counsellor_id")

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        head = verify_head_counsellor(cursor, counsellor_id)

        if not head:
            return jsonify({
                "status": "error",
                "message": "Only the Main Counsellor can view this list."
            }), 403

        # Main Counsellor can manage regular counsellors
        # across all registered colleges.
        cursor.execute(
            """
            SELECT
                counsellor_id,
                full_name,
                email,
                college,
                role,
                is_active,
                is_available,
                must_change_password
            FROM counsellors
            ORDER BY
                CASE WHEN role = 'head' THEN 0 ELSE 1 END,
                college ASC,
                full_name ASC
            """
        )

        counsellors = cursor.fetchall()

        for counsellor in counsellors:
            counsellor["is_available"] = bool(
                counsellor["is_available"]
            )
            counsellor["is_active"] = bool(
                counsellor["is_active"]
            )
            counsellor["must_change_password"] = bool(
                counsellor["must_change_password"]
            )

        return jsonify({
            "status": "success",
            "total_counsellors": len(counsellors),
            "counsellors": counsellors
        }), 200

    except Exception:
        current_app.logger.exception("GET COUNSELLORS ERROR")

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve counsellors."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# ACTIVATE / DEACTIVATE COUNSELLOR
# HEAD COUNSELLOR ONLY
# =====================================================

@counsellor_routes.route(
    "/manage/<int:target_id>/status",
    methods=["PUT"]
)
@require_password_change_completed
def update_counsellor_status(target_id):

    counsellor_id = session.get("counsellor_id")

    data = request.get_json(silent=True) or {}
    is_active = data.get("is_active")

    if type(is_active) is not bool:
        return jsonify({
            "status": "error",
            "message": "A valid account status is required."
        }), 400

    if target_id == counsellor_id:
        return jsonify({
            "status": "error",
            "message": "You cannot change your own account status."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        head = verify_head_counsellor(cursor, counsellor_id)

        if not head:
            return jsonify({
                "status": "error",
                "message": "Only the Main Counsellor can change account status."
            }), 403

        cursor.execute(
            """
            SELECT counsellor_id
            FROM counsellors
            WHERE counsellor_id = %s
              AND role = 'regular'
            """,
            (target_id,)
        )

        target = cursor.fetchone()

        if not target:
            return jsonify({
                "status": "error",
                "message": "Counsellor not found or cannot be managed."
            }), 404

        if is_active:
            cursor.execute(
                """
                UPDATE counsellors
                SET is_active = 1
                WHERE counsellor_id = %s
                """,
                (target_id,)
            )
        else:
            cursor.execute(
                """
                UPDATE counsellors
                SET is_active = 0,
                    last_seen = NULL
                WHERE counsellor_id = %s
                """,
                (target_id,)
            )

        connection.commit()

        return jsonify({
            "status": "success",
            "message": (
                "Counsellor activated successfully."
                if is_active
                else "Counsellor deactivated successfully."
            ),
            "counsellor_id": target_id,
            "is_active": is_active
        }), 200

    except Exception:
        if connection:
            connection.rollback()

        current_app.logger.exception("UPDATE COUNSELLOR STATUS ERROR")

        return jsonify({
            "status": "error",
            "message": "Unable to update counsellor status."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# GET TOTAL ASSESSMENTS
# =====================================================

@counsellor_routes.route("/assessment-count", methods=["GET"])
@require_password_change_completed
def get_college_assessment_count():

    counsellor_id = session.get("counsellor_id")

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT college
            FROM counsellors
            WHERE counsellor_id = %s
              AND is_active = 1
            """,
            (counsellor_id,)
        )

        counsellor = cursor.fetchone()

        if not counsellor or not counsellor["college"]:
            return jsonify({
                "status": "error",
                "message": "Counsellor college not found."
            }), 404

        cursor.execute(
            """
            SELECT COUNT(*) AS total_assessments
            FROM stress_assessments sa
            INNER JOIN students s
                ON sa.student_id = s.student_id
            WHERE s.college = %s
            """,
            (counsellor["college"],)
        )

        result = cursor.fetchone()

        return jsonify({
            "status": "success",
            "college": counsellor["college"],
            "total_assessments": result["total_assessments"]
        }), 200

    except Exception:
        current_app.logger.exception("ASSESSMENT COUNT ERROR")

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve assessment count."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# GET COLLEGE STUDENTS
# =====================================================

@counsellor_routes.route("/students", methods=["GET"])
@require_password_change_completed
def get_college_students():

    counsellor_id = session.get("counsellor_id")

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT college
            FROM counsellors
            WHERE counsellor_id = %s
              AND is_active = 1
            """,
            (counsellor_id,)
        )

        counsellor = cursor.fetchone()

        if not counsellor or not counsellor["college"]:
            return jsonify({
                "status": "error",
                "message": "Counsellor college not found."
            }), 404

        cursor.execute(
            """
            SELECT
                student_id,
                full_name,
                email,
                college_student_id,
                college,
                department,
                year_of_study,
                created_at
            FROM students
            WHERE college = %s
            ORDER BY created_at DESC
            """,
            (counsellor["college"],)
        )

        students = cursor.fetchall()

        return jsonify({
            "status": "success",
            "college": counsellor["college"],
            "total_students": len(students),
            "students": students
        }), 200

    except Exception:
        current_app.logger.exception("COUNSELLOR STUDENT LIST ERROR")

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve students."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# STRESS ANALYTICS
# =====================================================

@counsellor_routes.route("/stress-analytics", methods=["GET"])
@require_password_change_completed
def get_stress_analytics():

    counsellor_id = session.get("counsellor_id")

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT college
            FROM counsellors
            WHERE counsellor_id = %s
              AND is_active = 1
            """,
            (counsellor_id,)
        )

        counsellor = cursor.fetchone()

        if not counsellor:
            return jsonify({
                "status": "error",
                "message": "Counsellor account not found."
            }), 404

        cursor.execute(
            """
            SELECT
                sa.stress_level,
                COUNT(*) AS total
            FROM stress_assessments sa
            INNER JOIN students s
                ON sa.student_id = s.student_id
            WHERE s.college = %s
            GROUP BY sa.stress_level
            """,
            (counsellor["college"],)
        )

        results = cursor.fetchall()

        analytics = {
            "Low": 0,
            "Moderate": 0,
            "High": 0
        }

        for row in results:
            level = row["stress_level"]

            if level in analytics:
                analytics[level] = row["total"]

        total_assessments = sum(analytics.values())

        return jsonify({
            "status": "success",
            "analytics": {
                "low": analytics["Low"],
                "moderate": analytics["Moderate"],
                "high": analytics["High"],
                "total": total_assessments
            }
        }), 200

    except Exception:
        current_app.logger.exception("STRESS ANALYTICS ERROR")

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve stress analytics."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# STUDENTS NEEDING SUPPORT
# =====================================================

@counsellor_routes.route("/students-needing-support", methods=["GET"])
@require_password_change_completed
def get_students_needing_support():

    counsellor_id = session.get("counsellor_id")

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT college
            FROM counsellors
            WHERE counsellor_id = %s
              AND is_active = 1
            """,
            (counsellor_id,)
        )

        counsellor = cursor.fetchone()

        if not counsellor:
            return jsonify({
                "status": "error",
                "message": "Counsellor account not found."
            }), 404

        cursor.execute(
            """
            SELECT COUNT(*) AS students_needing_support
            FROM stress_assessments sa
            INNER JOIN students s
                ON sa.student_id = s.student_id
            WHERE s.college = %s
              AND sa.stress_level = 'High'
              AND NOT EXISTS (
                  SELECT 1
                  FROM stress_assessments newer
                  WHERE newer.student_id = sa.student_id
                    AND (
                        newer.assessment_date > sa.assessment_date
                        OR (
                            newer.assessment_date = sa.assessment_date
                            AND newer.assessment_id > sa.assessment_id
                        )
                    )
              )
            """,
            (counsellor["college"],)
        )

        result = cursor.fetchone()

        return jsonify({
            "status": "success",
            "students_needing_support":
                result["students_needing_support"]
        }), 200

    except Exception:
        current_app.logger.exception("STUDENTS NEEDING SUPPORT ERROR")

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve students needing support."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# COUNSELLING REQUEST COUNT
# =====================================================

@counsellor_routes.route("/counselling-request-count", methods=["GET"])
@require_password_change_completed
def get_counselling_request_count():

    counsellor_id = session.get("counsellor_id")

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT COUNT(*) AS total_requests
            FROM counselling_requests
            WHERE counsellor_id = %s
              AND status != 'Resolved'
            """,
            (counsellor_id,)
        )

        result = cursor.fetchone()

        return jsonify({
            "status": "success",
            "total_requests": result["total_requests"]
        }), 200

    except Exception:
        current_app.logger.exception(
            "COUNSELLING REQUEST COUNT ERROR"
        )

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve counselling request count."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =====================================================
# OVERVIEW DASHBOARD COUNTS
# =====================================================

@counsellor_routes.route("/overview-counts", methods=["GET"])
@require_password_change_completed
def get_overview_counts():

    counsellor_id = session.get("counsellor_id")

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT college
            FROM counsellors
            WHERE counsellor_id = %s
              AND is_active = 1
            """,
            (counsellor_id,)
        )

        counsellor = cursor.fetchone()

        if not counsellor:
            return jsonify({
                "status": "error",
                "message": "Counsellor account not found."
            }), 404

        college = counsellor["college"]

        cursor.execute(
            """
            SELECT COUNT(*) AS students_needing_support
            FROM stress_assessments sa
            INNER JOIN students s
                ON sa.student_id = s.student_id
            WHERE s.college = %s
              AND sa.stress_level = 'High'
              AND NOT EXISTS (
                  SELECT 1
                  FROM stress_assessments newer
                  WHERE newer.student_id = sa.student_id
                    AND (
                        newer.assessment_date > sa.assessment_date
                        OR (
                            newer.assessment_date = sa.assessment_date
                            AND newer.assessment_id > sa.assessment_id
                        )
                    )
              )
            """,
            (college,)
        )

        support_result = cursor.fetchone()

        cursor.execute(
            """
            SELECT COUNT(*) AS counselling_requests
            FROM counselling_requests
            WHERE counsellor_id = %s
              AND status != 'Resolved'
            """,
            (counsellor_id,)
        )

        request_result = cursor.fetchone()

        return jsonify({
            "status": "success",
            "students_needing_support":
                support_result["students_needing_support"],
            "counselling_requests":
                request_result["counselling_requests"]
        }), 200

    except Exception:
        current_app.logger.exception(
            "COUNSELLOR OVERVIEW COUNTS ERROR"
        )

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve overview counts."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()