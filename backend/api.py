from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import (
    JWTManager, create_access_token,
    jwt_required, get_jwt_identity
)
from sqlalchemy.orm import sessionmaker
from sqlalchemy.exc import IntegrityError
from datetime import datetime
import bcrypt

from db_config import engine
from models import Base, User, HealthData, Appointment, Prescription, SOSAlert, MedicationReminder

app = Flask(__name__)
CORS(app)

app.config["JWT_SECRET_KEY"] = "super-secret-key"
jwt = JWTManager(app)

Session = sessionmaker(bind=engine)
Base.metadata.create_all(engine)

# -------------------------------------------------------------
# SIGNUP
# -------------------------------------------------------------
@app.route("/signup", methods=["POST"])
def signup():
    db = Session()
    data = request.get_json()

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    role = data.get("role")

    if not all([name, email, password, role]):
        return jsonify({"error": "All fields are required"}), 400

    hashed_pw = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    try:
        new_user = User(name=name, email=email, password=hashed_pw, role=role)
        db.add(new_user)
        db.commit()
        return jsonify({"message": "Signup successful!"}), 201

    except IntegrityError:
        db.rollback()
        return jsonify({"error": "Email already registered"}), 400

    finally:
        db.close()


# -------------------------------------------------------------
# LOGIN
# -------------------------------------------------------------
@app.route("/login", methods=["POST"])
def login():
    db = Session()
    data = request.get_json()
    email = data.get("email")
    password = data.get("password")

    user = db.query(User).filter_by(email=email).first()
    if not user:
        return jsonify({"error": "Invalid email"}), 401

    if not bcrypt.checkpw(password.encode("utf-8"), user.password.encode("utf-8")):
        return jsonify({"error": "Invalid password"}), 401

    token = create_access_token(identity=str(user.id))

    db.close()
    return jsonify({
        "message": "Login successful",
        "token": token,
        "role": user.role,
        "user_id": user.id
    }), 200


# -------------------------------------------------------------
# GET USERS BY ROLE  (doctor / patient)
# -------------------------------------------------------------
@app.route("/get_users_by_role/<role>", methods=["GET"])
@jwt_required()
def get_users_by_role(role):
    db = Session()
    try:
        current_id = get_jwt_identity()

        user = db.query(User).filter_by(id=current_id).first()
        if not user:
            return jsonify({"success": False, "message": "User not found"}), 404

        users = db.query(User).filter_by(role=role).all()

        result = [
            {"id": u.id, "name": u.name, "email": u.email, "role": u.role}
            for u in users
        ]

        return jsonify({"success": True, "users": result}), 200

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

    finally:
        db.close()


# -------------------------------------------------------------
# GET DOCTORS  (Used by frontend)
# -------------------------------------------------------------
# -------------------------------------------------------------
# GET DOCTORS  (Used by frontend)
# -------------------------------------------------------------
@app.route("/get_doctors", methods=["GET"])
@jwt_required()
def get_doctors():
    db = Session()
    try:
        current_id = get_jwt_identity()

        user = db.query(User).filter_by(id=current_id).first()
        if not user:
            return jsonify({"success": False, "message": "User not found"}), 404

        doctors = db.query(User).filter_by(role="doctor").all()

        result = [
            {"id": d.id, "name": d.name, "email": d.email}
            for d in doctors
        ]

        return jsonify({"success": True, "doctors": result}), 200

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

    finally:
        db.close()




# -------------------------------------------------------------
# ADD HEALTH DATA
# -------------------------------------------------------------
@app.route("/add_health_data", methods=["POST"])
@jwt_required()
def add_health_data():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    bp = data.get("blood_pressure")
    sugar = data.get("sugar_level")
    hr = data.get("heart_rate")

    missing = []
    if not bp: missing.append("blood_pressure")
    if not sugar: missing.append("sugar_level")
    if not hr: missing.append("heart_rate")

    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 422

    db = Session()
    try:
        entry = HealthData(
            user_id=user_id,
            blood_pressure=bp,
            sugar_level=sugar,
            heart_rate=hr,
            timestamp=datetime.utcnow()
        )
        db.add(entry)
        db.commit()
        return jsonify({"message": "Health data added"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

    finally:
        db.close()


# -------------------------------------------------------------
# GET HEALTH DATA
# -------------------------------------------------------------
@app.route("/get_health_data/<int:user_id>", methods=["GET"])
@jwt_required()
def get_health_data(user_id):
    db = Session()
    try:
        data = db.query(HealthData).filter_by(user_id=user_id).all()
        result = [
            {
                "id": d.id,
                "blood_pressure": d.blood_pressure,
                "sugar_level": d.sugar_level,
                "heart_rate": d.heart_rate,
                "timestamp": d.timestamp.strftime("%Y-%m-%d %H:%M")
            }
            for d in data
        ]

        if not result:
            return jsonify({"success": False, "message": "No records", "records": []})

        return jsonify({"success": True, "records": result})

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

    finally:
        db.close()


# -------------------------------------------------------------
# BOOK APPOINTMENT
# -------------------------------------------------------------
@app.route("/book_appointment", methods=["POST"])
@jwt_required()
def book_appointment():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    doctor_id = data.get("doctor_id")
    date = data.get("appointment_date")

    if not doctor_id or not date:
        return jsonify({"error": "doctor_id and appointment_date required"}), 422

    try:
        parsed = datetime.strptime(date, "%Y-%m-%d")
    except:
        return jsonify({"error": "Invalid date format"}), 422

    db = Session()
    try:
        appt = Appointment(
            user_id=user_id,
            doctor_id=int(doctor_id),
            appointment_date=parsed,
            status="pending"
        )
        db.add(appt)
        db.commit()
        return jsonify({"message": "Appointment booked"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

    finally:
        db.close()


# -------------------------------------------------------------
# GET APPOINTMENTS
# -------------------------------------------------------------
@app.route("/get_appointments", methods=["GET"])
@jwt_required()
def get_appointments():
    user_id = int(get_jwt_identity())
    db = Session()
    try:
        user = db.query(User).filter_by(id=user_id).first()

        if user.role == "doctor":
            appointments = db.query(Appointment).filter_by(doctor_id=user_id).all()
        else:
            appointments = db.query(Appointment).filter_by(user_id=user_id).all()

        result = [
            {
                "id": a.id,
                "patient_id": a.user_id,
                "doctor_id": a.doctor_id,
                "doctor_name": a.doctor.name if a.doctor else "",
                "appointment_date": a.appointment_date.strftime("%Y-%m-%d"),
                "status": a.status
            }
            for a in appointments
        ]

        return jsonify({"success": True, "appointments": result})

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

    finally:
        db.close()
# -------------------------------------------------------------
# GET DOCTOR APPOINTMENTS
# -------------------------------------------------------------
@app.route("/get_doctor_appointments", methods=["GET"])
@jwt_required()
def get_doctor_appointments():
    db = Session()
    try:
        doctor_id = int(get_jwt_identity())

        # Check if user is a doctor
        doctor = db.query(User).filter_by(id=doctor_id, role="doctor").first()
        if not doctor:
            return jsonify({"success": False, "message": "Only doctors can view appointments"}), 403

        # Fetch appointments for this doctor
        appointments = (
            db.query(Appointment)
            .filter_by(doctor_id=doctor_id)
            .order_by(Appointment.appointment_date.desc())
            .all()
        )

        result = [
            {
                "id": a.id,
                "patient_id": a.user_id,
                "doctor_id": a.doctor_id,
                "doctor_name": doctor.name,
                "appointment_date": a.appointment_date.strftime("%Y-%m-%d"),
                "status": a.status,
            }
            for a in appointments
        ]

        return jsonify({"success": True, "appointments": result}), 200

    except Exception as e:
        print("❌ get_doctor_appointments ERROR:", e)
        return jsonify({"success": False, "error": str(e)}), 500
    finally:
        db.close()

# ------------------------------------------------------
# ADD MEDICATION REMINDER
# ------------------------------------------------------
@app.route("/add_reminder", methods=["POST"])
@jwt_required()
def add_reminder():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    medicine_name = data.get("medicine_name")
    dosage = data.get("dosage")
    time = data.get("time")

    if not all([medicine_name, dosage, time]):
        missing = []
        if not medicine_name: missing.append("medicine_name")
        if not dosage: missing.append("dosage")
        if not time: missing.append("time")
        return jsonify({"success": False, "message": f"Missing fields: {', '.join(missing)}"}), 422

    db = Session()
    try:
        new_reminder = MedicationReminder(
            user_id=user_id,
            medicine_name=medicine_name,
            dosage=dosage,
            time=time
        )
        db.add(new_reminder)
        db.commit()

        return jsonify({"success": True, "message": "Reminder added successfully"}), 200

    except Exception as e:
        db.rollback()
        print("❌ Error adding reminder:", e)
        return jsonify({"success": False, "error": str(e)}), 500

    finally:
        db.close()
# ------------------------------------------------------
# GET REMINDERS
# ------------------------------------------------------
@app.route("/get_reminders/<int:user_id>", methods=["GET"])
@jwt_required()
def get_reminders(user_id):
    db = Session()
    try:
        reminders = (
            db.query(MedicationReminder)
            .filter_by(user_id=user_id)
            .order_by(MedicationReminder.id.desc())
            .all()
        )

        result = [
            {
                "id": r.id,
                "medicine_name": r.medicine_name,
                "dosage": r.dosage,
                "time": r.time,
                "status": r.status
            }
            for r in reminders
        ]

        return jsonify({"success": True, "reminders": result}), 200

    except Exception as e:
        print("❌ Error fetching reminders:", e)
        return jsonify({"success": False, "error": str(e)}), 500

    finally:
        db.close()
# -------------------------------------------------------------
# ADD PRESCRIPTION (Doctor Only)
# -------------------------------------------------------------
@app.route("/add_prescription", methods=["POST"])
@jwt_required()
def add_prescription():
    db = Session()
    try:
        doctor_id = int(get_jwt_identity())

        # Check doctor
        doctor = db.query(User).filter_by(id=doctor_id, role="doctor").first()
        if not doctor:
            return jsonify({"success": False, "message": "Only doctors can add prescriptions"}), 403

        data = request.get_json()
        patient_id = data.get("patient_id")
        medicine_name = data.get("medicine_name")
        dosage = data.get("dosage")
        notes = data.get("notes", "")
        instructions = data.get("instructions", "")

        # Validate
        if not all([patient_id, medicine_name, dosage]):
            return jsonify({"success": False, "message": "Missing fields"}), 422

        # Validate patient exists
        patient = db.query(User).filter_by(id=patient_id, role="patient").first()
        if not patient:
            return jsonify({"success": False, "message": "Patient not found"}), 404

        # Create prescription
        new_prescription = Prescription(
            doctor_id=doctor_id,
            patient_id=patient_id,
            medicine_name=medicine_name,
            dosage=dosage,
            notes=notes,
            instructions=instructions,
            date_issued=datetime.utcnow()
        )

        db.add(new_prescription)
        db.commit()

        return jsonify({"success": True, "message": "Prescription added successfully"}), 200

    except Exception as e:
        print("❌ add_prescription ERROR:", e)
        db.rollback()
        return jsonify({"success": False, "error": str(e)}), 500

    finally:
        db.close()

# -------------------------------------------------------------
# GET PRESCRIPTIONS (for doctor or patient)
# -------------------------------------------------------------
@app.route("/get_prescriptions", methods=["GET"])
@jwt_required()
def get_prescriptions():
    db = Session()
    try:
        user_id = int(get_jwt_identity())
        user = db.query(User).filter_by(id=user_id).first()

        if not user:
            return jsonify({"success": False, "message": "User not found"}), 404

        # doctor → prescriptions they issued
        if user.role == "doctor":
            prescriptions = db.query(Prescription).filter_by(doctor_id=user_id).all()

        # patient → prescriptions assigned to them
        elif user.role == "patient":
            prescriptions = db.query(Prescription).filter_by(patient_id=user_id).all()

        else:
            prescriptions = []

        result = [
            {
                "id": p.id,
                "doctor_id": p.doctor_id,
                "patient_id": p.patient_id,
                "medicine_name": p.medicine_name,
                "dosage": p.dosage,
                "notes": p.notes,
                "instructions": p.instructions,
                "date_issued": p.date_issued.strftime("%Y-%m-%d %H:%M:%S"),
            }
            for p in prescriptions
        ]

        return jsonify({"success": True, "prescriptions": result}), 200

    except Exception as e:
        print("❌ Error fetching prescriptions:", e)
        return jsonify({"success": False, "error": str(e)}), 500
    finally:
        db.close()

@app.route("/send_sos", methods=["POST"])
@jwt_required()
def send_sos():
    db = Session()
    try:
        user_id = int(get_jwt_identity())

        data = request.get_json()
        message = data.get("message", "🚨 Emergency! SOS Alert triggered.")

        sos = SOSAlert(
            user_id=user_id,
            message=message,
            timestamp=datetime.utcnow(),
            status="active"
        )

        db.add(sos)
        db.commit()

        return jsonify({"success": True, "message": "SOS alert sent"}), 200

    except Exception as e:
        print("❌ send_sos ERROR:", e)
        db.rollback()
        return jsonify({"success": False, "error": str(e)}), 500

    finally:
        db.close()
@app.route("/get_sos_alerts", methods=["GET"])
@jwt_required()
def get_sos_alerts():
    db = Session()
    try:
        user_id = int(get_jwt_identity())
        user = db.query(User).filter_by(id=user_id).first()

        if not user:
            return jsonify({"success": False, "message": "User not found"}), 404

        # Patients see only their own alerts
        # Doctors & caregivers see all alerts
        if user.role == "patient":
            alerts = db.query(SOSAlert).filter_by(user_id=user_id).order_by(SOSAlert.timestamp.desc()).all()
        else:
            alerts = db.query(SOSAlert).order_by(SOSAlert.timestamp.desc()).all()

        result = [
            {
                "id": a.id,
                "user_id": a.user_id,
                "message": a.message,
                "timestamp": a.timestamp.strftime("%Y-%m-%d %H:%M:%S"),
                "status": a.status
            }
            for a in alerts
        ]

        return jsonify({"success": True, "alerts": result}), 200

    except Exception as e:
        print("❌ get_sos_alerts ERROR:", e)
        return jsonify({"success": False, "error": str(e)}), 500

    finally:
        db.close()


# -------------------------------------------------------------
# MAIN
# -------------------------------------------------------------
if __name__ == "__main__":
    print("🚀 Backend running...")
    app.run(host="0.0.0.0", port=5000, debug=True)
