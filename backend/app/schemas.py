from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional
from app.models import RegistrationStatus

class RegisterRequest(BaseModel):
    full_name: str
    phone: str

class RegistrationResponse(BaseModel):
    id: int
    full_name: str
    phone: str
    status: RegistrationStatus
    cancellation_token: str
    waitlist_position: Optional[int] = None
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class WorkshopStatusResponse(BaseModel):
    id: int
    title: str
    capacity: int
    confirmed_count: int
    waitlist_count: int
    is_full: bool
