import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app
from app.models import Workshop
from sqlalchemy.pool import StaticPool

SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture
def client():
    # ساخت جدول‌ها در دیتابیس حافظه‌ای
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()

    # ایجاد یک کارگاه با ظرفیت ۲ نفر
    workshop = Workshop(title="کارگاه تست وب‌سرویس", capacity=2)
    db.add(workshop)
    db.commit()

    # Override کردن دیتابیس در FastAPI
    def override_get_db():
        try:
            yield db
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()

    db.close()
    Base.metadata.drop_all(bind=engine)
    app.dependency_overrides.clear()


def test_get_workshop_status(client):
    """بررسی اندپوینت وضعیت کارگاه در حالت اولیه"""
    response = client.get("/workshops/1/status")
    assert response.status_code == 200
    data = response.json()
    assert data["capacity"] == 2
    assert data["confirmed_count"] == 0
    assert data["waitlist_count"] == 0
    assert data["is_full"] is False


def test_register_and_waitlist_flow(client):
    """جریان کامل ثبت‌نام: ۲ نفر اول تایید، نفر سوم در صف انتظار"""
    # ثبت‌نام نفر ۱
    res1 = client.post("/workshops/1/register", json={"full_name": "علی محمدی", "phone": "09121111111"})
    assert res1.status_code == 201
    assert res1.json()["status"] == "CONFIRMED"

    # ثبت‌نام نفر ۲
    res2 = client.post("/workshops/1/register", json={"full_name": "سارا احمدی", "phone": "09122222222"})
    assert res2.status_code == 201
    assert res2.json()["status"] == "CONFIRMED"

    # بررسی وضعیت (باید پر شده باشد)
    status_res = client.get("/workshops/1/status")
    assert status_res.json()["is_full"] is True
    assert status_res.json()["confirmed_count"] == 2

    # ثبت‌نام نفر ۳ (باید برود تو صف انتظار با پوزیشن ۱)
    res3 = client.post("/workshops/1/register", json={"full_name": "رضا صادقی", "phone": "09123333333"})
    assert res3.status_code == 201
    assert res3.json()["status"] == "WAITLIST"
    assert res3.json()["waitlist_position"] == 1


def test_cancellation_endpoint(client):
    """بررسی اندپوینت لغو ثبت‌نام با توکن"""
    # ثبت یک کاربر
    res = client.post("/workshops/1/register", json={"full_name": "علی محمدی", "phone": "09121111111"})
    token = res.json()["cancellation_token"]

    # لغو با توکن
    cancel_res = client.post(f"/workshops/cancel/{token}")
    assert cancel_res.status_code == 200
    assert cancel_res.json()["status"] == "CANCELLED"

    # لغو مجدد با توکن نامعتبر
    invalid_res = client.post("/workshops/cancel/invalid-fake-token")
    assert invalid_res.status_code == 404
