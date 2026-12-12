from typing import Optional

from sqlalchemy.orm import Session

from app.models import Registration, Workshop, RegistrationStatus
from app.schemas import RegisterRequest, RegistrationResponse, WorkshopStatusResponse



def register_user_for_workshop(
    db: Session, workshop_id: int, request: RegisterRequest
) -> RegistrationResponse:
    workshop = (
        db.query(Workshop)
        .filter(Workshop.id == workshop_id)
        .first()
    )
    if not workshop:
        raise ValueError(f"Workshop with id {workshop_id} not found")

    confirmed_count = (
        db.query(Registration)
        .filter(
            Registration.workshop_id == workshop_id,
            Registration.status == RegistrationStatus.CONFIRMED,
        )
        .count()
    )

    if confirmed_count < workshop.capacity:
        new_registration = Registration(
            workshop_id=workshop_id,
            full_name=request.full_name,
            phone=request.phone,
            status=RegistrationStatus.CONFIRMED,
        )
        db.add(new_registration)
        db.commit()
        db.refresh(new_registration)
        return RegistrationResponse(
            id=new_registration.id,
            full_name=new_registration.full_name,
            phone=new_registration.phone,
            status=new_registration.status,
            cancellation_token=new_registration.cancellation_token,
            waitlist_position=None,
            created_at=new_registration.created_at,
        )
    else:
        waitlist_count = (
            db.query(Registration)
            .filter(
                Registration.workshop_id == workshop_id,
                Registration.status == RegistrationStatus.WAITLIST,
            )
            .count()
        )
        position = waitlist_count + 1

        new_registration = Registration(
            workshop_id=workshop_id,
            full_name=request.full_name,
            phone=request.phone,
            status=RegistrationStatus.WAITLIST,
        )
        db.add(new_registration)
        db.commit()
        db.refresh(new_registration)
        return RegistrationResponse(
            id=new_registration.id,
            full_name=new_registration.full_name,
            phone=new_registration.phone,
            status=new_registration.status,
            cancellation_token=new_registration.cancellation_token,
            waitlist_position=position,
            created_at=new_registration.created_at,
        )


def cancel_registration(
    db: Session, cancellation_token: str
) -> Optional[Registration]:
    reg = (
        db.query(Registration)
        .filter(Registration.cancellation_token == cancellation_token)
        .first()
    )
    if not reg:
        return None

    # اگر از قبل لغو شده، نباید دوباره پردازش شود
    if reg.status == RegistrationStatus.CANCELLED:
        return reg

    old_status = reg.status
    workshop_id = reg.workshop_id

    reg.status = RegistrationStatus.CANCELLED
    db.commit()
    db.refresh(reg)

    if old_status == RegistrationStatus.CONFIRMED:
        oldest_waitlist = (
            db.query(Registration)
            .filter(
                Registration.workshop_id == workshop_id,
                Registration.status == RegistrationStatus.WAITLIST,
            )
            .order_by(Registration.created_at.asc(), Registration.id.asc())
            .first()
        )
        if oldest_waitlist:
            oldest_waitlist.status = RegistrationStatus.CONFIRMED
            db.commit()

    return reg



def get_workshop_status(db: Session, workshop_id: int) -> WorkshopStatusResponse:
    workshop = db.query(Workshop).filter(Workshop.id == workshop_id).first()
    if not workshop:
        raise ValueError(f"Workshop with id {workshop_id} not found")

    confirmed_count = (
        db.query(Registration)
        .filter(
            Registration.workshop_id == workshop_id,
            Registration.status == RegistrationStatus.CONFIRMED,
        )
        .count()
    )

    waitlist_count = (
        db.query(Registration)
        .filter(
            Registration.workshop_id == workshop_id,
            Registration.status == RegistrationStatus.WAITLIST,
        )
        .count()
    )

    return WorkshopStatusResponse(
        id=workshop.id,
        title=workshop.title,
        capacity=workshop.capacity,
        confirmed_count=confirmed_count,
        waitlist_count=waitlist_count,
        is_full=(confirmed_count >= workshop.capacity),
    )



