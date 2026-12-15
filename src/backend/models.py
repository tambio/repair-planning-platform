import enum
from datetime import datetime

from sqlalchemy import (
    Column,
    Date,
    DateTime,
    Enum as SAEnum,
    Float,
    ForeignKey,
    Integer,
    String,
)
from sqlalchemy.orm import relationship

from database import Base


class UserRole(str, enum.Enum):
    BUILDER = "builder"
    CLIENT = "client"


class WorkType(str, enum.Enum):
    COSMETIC = "cosmetic"
    CAPITAL = "capital"
    DESIGNER = "designer"


class ProjectStatus(str, enum.Enum):
    ACTIVE = "active"
    COMPLETED = "completed"


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(
        SAEnum(
            UserRole,
            name="user_role",
            native_enum=False,
            create_constraint=True,
            validate_strings=True,
            values_callable=lambda enum_cls: [member.value for member in enum_cls],
            length=20,
        ),
        nullable=False,
    )

    projects_as_builder = relationship("Project", foreign_keys="Project.builder_id", back_populates="builder")
    projects_as_client = relationship("Project", foreign_keys="Project.client_id", back_populates="client")


class Project(Base):
    __tablename__ = "projects"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    address = Column(String, nullable=False)
    area = Column(Float, nullable=False)
    work_type = Column(
        SAEnum(
            WorkType,
            name="project_work_type",
            native_enum=False,
            create_constraint=True,
            validate_strings=True,
            values_callable=lambda enum_cls: [member.value for member in enum_cls],
            length=20,
        ),
        nullable=False,
    )
    start_date = Column(Date, nullable=False)
    material_budget = Column(Float, nullable=False)
    invite_code = Column(String, unique=True, index=True)
    status = Column(
        SAEnum(
            ProjectStatus,
            name="project_status",
            native_enum=False,
            create_constraint=True,
            validate_strings=True,
            values_callable=lambda enum_cls: [member.value for member in enum_cls],
            length=20,
        ),
        nullable=False,
        default=ProjectStatus.ACTIVE,
    )

    builder_id = Column(Integer, ForeignKey("users.id"))
    client_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    builder = relationship("User", foreign_keys=[builder_id], back_populates="projects_as_builder")
    client = relationship("User", foreign_keys=[client_id], back_populates="projects_as_client")
