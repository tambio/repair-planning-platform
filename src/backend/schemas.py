from pydantic import BaseModel, ConfigDict, EmailStr, field_validator

from models import UserRole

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
