from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base
from sqlalchemy.orm import sessionmaker
import os

SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./workshop.db")

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def seed_initial_data():
    from app.models import Workshop
    db = SessionLocal()
    try:
        workshop_exists = db.query(Workshop).first()
        if not workshop_exists:
            sample_workshop = Workshop(
                title="کارگاه عملی توسعه نرم‌افزار و معماری مقیاس‌پذیر",
                capacity=5
            )
            db.add(sample_workshop)
            db.commit()
    finally:
        db.close()
