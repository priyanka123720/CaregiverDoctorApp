from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Date
from sqlalchemy.orm import declarative_base, relationship
from datetime import datetime
from db_config import engine

Base = declarative_base()

# -------------------- USER MODEL --------------------
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    name = Column(String(120), nullable=False)
    email = Column(String(120), unique=True, nullable=False)
    password = Column(String(200), nullable=False)
    role = Column(String(50), nullable=False)

    # Relationships (FOREIGN KEYS MUST BE SPECIFIED)
    appointments = relationship(
        "Appointment",
        back_populates="patient",
        foreign_keys="Appointment.user_id"
    )

    doctor_appointments = relationship(
        "Appointment",
        back_populates="doctor",
        foreign_keys="Appointment.doctor_id"
    )

    prescriptions_given = relationship(
        "Prescription",
        back_populates="doctor",
        foreign_keys="Prescription.doctor_id"
    )

    prescriptions_received = relationship(
        "Prescription",
        back_populates="patient",
        foreign_keys="Prescription.patient_id"
    )

    reminders = relationship(
        "MedicationReminder",
        back_populates="user",
        foreign_keys="MedicationReminder.user_id"
    )

    sos_alerts = relationship(
        "SOSAlert",
        back_populates="user",
        foreign_keys="SOSAlert.user_id"
    )


# -------------------- HEALTH DATA MODEL --------------------
class HealthData(Base):
    __tablename__ = "health_data"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    blood_pressure = Column(String(50))
    sugar_level = Column(String(50))
    heart_rate = Column(String(50))
    timestamp = Column(DateTime, default=datetime.utcnow)

    user = relationship("User")


# -------------------- APPOINTMENT MODEL --------------------
class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))  # patient
    doctor_id = Column(Integer, ForeignKey("users.id"))  # doctor
    appointment_date = Column(Date)
    status = Column(String(30), default="pending")

    # Relationships
    patient = relationship(
        "User",
        back_populates="appointments",
        foreign_keys=[user_id]
    )

    doctor = relationship(
        "User",
        back_populates="doctor_appointments",
        foreign_keys=[doctor_id]
    )


# -------------------- PRESCRIPTION MODEL --------------------
class Prescription(Base):
    __tablename__ = "prescriptions"

    id = Column(Integer, primary_key=True)
    doctor_id = Column(Integer, ForeignKey("users.id"))
    patient_id = Column(Integer, ForeignKey("users.id"))
    medicine_name = Column(String(100))
    dosage = Column(String(100))
    notes = Column(String(250))
    instructions = Column(String(250))
    date_issued = Column(DateTime, default=datetime.utcnow)

    doctor = relationship(
        "User",
        foreign_keys=[doctor_id],
        back_populates="prescriptions_given"
    )

    patient = relationship(
        "User",
        foreign_keys=[patient_id],
        back_populates="prescriptions_received"
    )


# -------------------- MEDICATION REMINDER MODEL --------------------
class MedicationReminder(Base):
    __tablename__ = "medication_reminders"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    medicine_name = Column(String(100))
    dosage = Column(String(50))
    time = Column(String(50))
    status = Column(String(20), default="active")

    user = relationship(
        "User",
        back_populates="reminders",
        foreign_keys=[user_id]
    )


# -------------------- SOS ALERT MODEL --------------------
class SOSAlert(Base):
    __tablename__ = "sos_alerts"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    message = Column(String(255))
    timestamp = Column(DateTime, default=datetime.utcnow)
    status = Column(String(50), default="active")

    user = relationship(
        "User",
        back_populates="sos_alerts",
        foreign_keys=[user_id]
    )


# -------------------- CREATE TABLES --------------------
Base.metadata.create_all(bind=engine)
