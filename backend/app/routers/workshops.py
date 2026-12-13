from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Registration, RegistrationStatus
from app.schemas import (
      RegisterRequest,
      RegistrationResponse,
      WorkshopStatusResponse,
      BatchTokenRequest,
  )
from app.services import (
    get_workshop_status,
    register_user_for_workshop,
    cancel_registration,
)


router = APIRouter(prefix="/workshops", tags=["Workshops"])


@router.get("/{workshop_id}/status", response_model=WorkshopStatusResponse)
def get_status(workshop_id: int, db: Session = Depends(get_db)):
    try:
        return get_workshop_status(db, workshop_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.post(
    "/{workshop_id}/register",
    response_model=RegistrationResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(workshop_id: int, request: RegisterRequest, db: Session = Depends(get_db)):
    try:
        return register_user_for_workshop(db, workshop_id, request)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.post("/cancel/{cancellation_token}")
def cancel(cancellation_token: str, db: Session = Depends(get_db)):
    reg = cancel_registration(db, cancellation_token)
    if not reg:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Invalid cancellation token"
        )
    return {"message": "Registration cancelled successfully", "status": reg.status}


@router.post("/registrations/batch-status", response_model=List[RegistrationResponse])
def get_batch_registration_status(
    payload: BatchTokenRequest, db: Session = Depends(get_db)
):
    if not payload.tokens:
        return []
    registrations = (
        db.query(Registration)
        .filter(Registration.cancellation_token.in_(payload.tokens))
        .all()
    )
    # محاسبه رتبه صف فقط برای افرادی که در صف انتظار هستند
    results = []
    for reg in registrations:
        current_pos = None
        if reg.status == RegistrationStatus.WAITLIST:
            current_pos = (
                db.query(Registration)
                .filter(
                    Registration.workshop_id == reg.workshop_id,
                    Registration.status == RegistrationStatus.WAITLIST,
                    Registration.created_at <= reg.created_at,
                    Registration.id <= reg.id,
                )
                .count()
            )
        results.append(
            RegistrationResponse(
                id=reg.id,
                full_name=reg.full_name,
                phone=reg.phone,
                status=reg.status,
                cancellation_token=reg.cancellation_token,
                waitlist_position=current_pos,
                created_at=reg.created_at,
            )
        )
    return results
