from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import RegisterRequest, RegistrationResponse, WorkshopStatusResponse
from app.services import register_user_for_workshop, cancel_registration, get_workshop_status

router = APIRouter(prefix="/workshops", tags=["Workshops"])


@router.get("/{workshop_id}/status", response_model=WorkshopStatusResponse)
def get_status(workshop_id: int, db: Session = Depends(get_db)):
    try:
        return get_workshop_status(db, workshop_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.post("/{workshop_id}/register", response_model=RegistrationResponse, status_code=status.HTTP_201_CREATED)
def register(workshop_id: int, request: RegisterRequest, db: Session = Depends(get_db)):
    try:
        return register_user_for_workshop(db, workshop_id, request)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.post("/cancel/{cancellation_token}")
def cancel(cancellation_token: str, db: Session = Depends(get_db)):
    reg = cancel_registration(db, cancellation_token)
    if not reg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invalid cancellation token")
    return {"message": "Registration cancelled successfully", "status": reg.status}
