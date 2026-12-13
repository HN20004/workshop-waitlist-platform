import re
from pydantic import BaseModel, ConfigDict,Field, field_validator
from datetime import datetime
from typing import Optional, List
from app.models import RegistrationStatus

class RegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=3, max_length=50)
    phone: str = Field(...)

    @field_validator('phone')
    @classmethod
    def validate_phone(cls, v: str) -> str:
        clean_phone = v.strip()
        # اعتبارسنجی موبایل ایران (با 09 یا +989)
        pattern = r"^(09|\+989)\d{9}$"
        if not re.match(pattern, clean_phone):
            raise ValueError("شماره تماس وارد شده معتبر نیست (باید شماره موبایل معتبر باشد)")
        return clean_phone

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

class BatchTokenRequest(BaseModel):
    tokens: List[str]
