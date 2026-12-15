from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from models import ProjectStatus, UserRole, WorkType

PASSWORD_MIN_LENGTH = 8


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    role: UserRole

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        if not value:
            raise ValueError("Пароль не может быть пустым")
        if len(value) < PASSWORD_MIN_LENGTH:
            raise ValueError(
                f"Пароль должен содержать минимум {PASSWORD_MIN_LENGTH} символов"
            )
        if any(char.isspace() for char in value):
            raise ValueError("Пароль не должен содержать пробелы")
        return value


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    role: UserRole


class ProjectCreate(BaseModel):
    title: str = Field(min_length=1)
    address: str = Field(min_length=1)
    area: float = Field(gt=0)
    work_type: WorkType
    start_date: date
    material_budget: float = Field(ge=0)


class ProjectUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1)
    address: str | None = Field(default=None, min_length=1)
    area: float | None = Field(default=None, gt=0)
    work_type: WorkType | None = None
    start_date: date | None = None
    material_budget: float | None = Field(default=None, ge=0)
    status: ProjectStatus | None = None


class ProjectResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    address: str
    area: float
    work_type: WorkType
    start_date: date
    material_budget: float
    invite_code: str | None
    status: ProjectStatus
    builder_id: int | None
    client_id: int | None
    created_at: datetime | None


class InviteCodeResponse(BaseModel):
    invite_code: str
