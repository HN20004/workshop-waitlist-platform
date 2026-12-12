import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.database import Base
from app.models import Workshop, Registration, RegistrationStatus
from app.schemas import RegisterRequest
from app.services import register_user_for_workshop, cancel_registration

# دیتابیس تستی کامپکت روی حافظه (In-Memory)
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

@pytest.fixture
def db_session():
    engine = create_engine(
        SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    
    # کارگاه تستی با ظرفیت دقیق ۲ نفر
    workshop = Workshop(title="کارگاه تست لایو", capacity=2)
    db.add(workshop)
    db.commit()
    db.refresh(workshop)
    
    yield db
    
    db.close()
    Base.metadata.drop_all(bind=engine)


def test_first_registrations_are_confirmed(db_session):
    """کاربران تا سقف ظرفیت باید مستقیم CONFIRMED شوند"""
    req1 = RegisterRequest(full_name="علی محمدی", phone="09120000001")
    req2 = RegisterRequest(full_name="رضا رضایی", phone="09120000002")

    res1 = register_user_for_workshop(db_session, workshop_id=1, request=req1)
    res2 = register_user_for_workshop(db_session, workshop_id=1, request=req2)

    assert res1.status == RegistrationStatus.CONFIRMED
    assert res2.status == RegistrationStatus.CONFIRMED


def test_waitlist_when_capacity_full(db_session):
    """بعد از پر شدن ظرفیت، کاربر بعدی وارد WAITLIST شده و موقعیت صف دریافت می‌کند"""
    # پر کردن ظرفیت ۲ نفره
    register_user_for_workshop(db_session, 1, RegisterRequest(full_name="کاربر ۱", phone="09120000001"))
    register_user_for_workshop(db_session, 1, RegisterRequest(full_name="کاربر ۲", phone="09120000002"))

    # کاربر سوم (باید برود تو لیست انتظار)
    req3 = RegisterRequest(full_name="کاربر ۳", phone="09120000003")
    res3 = register_user_for_workshop(db_session, 1, req3)

    assert res3.status == RegistrationStatus.WAITLIST
    assert res3.waitlist_position == 1


def test_automatic_promotion_on_cancellation(db_session):
    """وقتی کاربر تایید شده انصراف می‌دهد، نفر اول لیست انتظار باید ارتقا یابد"""
    # ثبت ۲ تایید شده و ۱ ویت‌لیست
    res1 = register_user_for_workshop(db_session, 1, RegisterRequest(full_name="کاربر ۱", phone="09120000001"))
    register_user_for_workshop(db_session, 1, RegisterRequest(full_name="کاربر ۲", phone="09120000002"))
    res3 = register_user_for_workshop(db_session, 1, RegisterRequest(full_name="کاربر ۳", phone="09120000003"))

    assert res3.status == RegistrationStatus.WAITLIST

    # کاربر اول انصراف می‌دهد
    cancelled_user = cancel_registration(db_session, cancellation_token=res1.cancellation_token)
    assert cancelled_user.status == RegistrationStatus.CANCELLED

    # کاربر ۳ (نفر اول لیست انتظار) باید خودکار CONFIRMED شده باشد
    promoted_user = db_session.query(Registration).filter(Registration.id == res3.id).first()
    assert promoted_user.status == RegistrationStatus.CONFIRMED


def test_cancel_with_invalid_token(db_session):
    """لغو با توکن اشتباه باید خطا برگرداند (None یا Exception)"""
    result = cancel_registration(db_session, cancellation_token="invalid-uuid-token")
    assert result is None

def test_fifo_promotion_order(db_session):
    """تضمین اولویت صف: در صورت انصراف، دقیقاً نفر اول ویت‌لیست باید تایید شود و نفر دوم در انتظار بماند"""
    # پر کردن ظرفیت ۲ نفره
    res1 = register_user_for_workshop(db_session, 1, RegisterRequest(full_name="کاربر ۱", phone="09120000001"))
    register_user_for_workshop(db_session, 1, RegisterRequest(full_name="کاربر ۲", phone="09120000002"))

    # ورود دو نفر به ویت‌لیست (کاربر ۳ نفر اول، کاربر ۴ نفر دوم)
    res3 = register_user_for_workshop(db_session, 1, RegisterRequest(full_name="کاربر ۳", phone="09120000003"))
    res4 = register_user_for_workshop(db_session, 1, RegisterRequest(full_name="کاربر ۴", phone="09120000004"))

    # لغو نفر اول کارگاه
    cancel_registration(db_session, res1.cancellation_token)

    # بازخوانی از دیتابیس
    user3 = db_session.query(Registration).filter(Registration.id == res3.id).first()
    user4 = db_session.query(Registration).filter(Registration.id == res4.id).first()

    assert user3.status == RegistrationStatus.CONFIRMED
    assert user4.status == RegistrationStatus.WAITLIST


def test_cancel_waitlist_user_does_not_promote_others(db_session):
    """لغو ثبت‌ نام کاربری که در صف انتظار است نباید وضعیت دیگران را تغییر دهد"""
    register_user_for_workshop(db_session, 1, RegisterRequest(full_name="کاربر ۱", phone="09120000001"))
    register_user_for_workshop(db_session, 1, RegisterRequest(full_name="کاربر ۲", phone="09120000002"))
    res3 = register_user_for_workshop(db_session, 1, RegisterRequest(full_name="کاربر ۳", phone="09120000003"))

    # کاربر صف انتظار انصراف می‌دهد
    cancelled_user = cancel_registration(db_session, res3.cancellation_token)
    assert cancelled_user.status == RegistrationStatus.CANCELLED

    # بررسی ظرفیت تاییدشده‌ها که دست‌نخورده باقی بمانند
    confirmed_count = db_session.query(Registration).filter(
        Registration.workshop_id == 1,
        Registration.status == RegistrationStatus.CONFIRMED
    ).count()
    assert confirmed_count == 2
