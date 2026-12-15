import logging
import secrets

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError
from sqlalchemy import or_, text
from sqlalchemy.orm import Session

from database import SessionLocal
import auth
import models
import schemas

logger = logging.getLogger(__name__)

INVITE_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
INVITE_CODE_LENGTH = 8

app = FastAPI(title="Renovation Platform API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer(auto_error=False)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    db: Session = Depends(get_db),
) -> models.User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Недействительный или отсутствующий токен",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if credentials is None:
        raise credentials_exception

    try:
        payload = auth.decode_access_token(credentials.credentials)
    except JWTError:
        raise credentials_exception from None

    user_id = payload.get("id")
    email = payload.get("sub")
    if not isinstance(user_id, int) or not isinstance(email, str):
        raise credentials_exception

    db_user = db.get(models.User, user_id)
    if db_user is None or db_user.email != email:
        raise credentials_exception
    return db_user


def require_builder(current_user: models.User) -> None:
    if current_user.role != models.UserRole.BUILDER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Действие доступно только бригадиру",
        )


def require_client(current_user: models.User) -> None:
    if current_user.role != models.UserRole.CLIENT:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Действие доступно только заказчику",
        )


def generate_invite_code(db: Session) -> str:
    for _ in range(10):
        code = "".join(
            secrets.choice(INVITE_CODE_ALPHABET) for _ in range(INVITE_CODE_LENGTH)
        )
        exists = (
            db.query(models.Project)
            .filter(models.Project.invite_code == code)
            .first()
        )
        if exists is None:
            return code
    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail="Не удалось сгенерировать пригласительный код",
    )


def get_project_or_404(db: Session, project_id: int) -> models.Project:
    project = db.get(models.Project, project_id)
    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Проект не найден",
        )
    return project


def get_owned_project(
    db: Session, project_id: int, current_user: models.User
) -> models.Project:
    require_builder(current_user)
    project = get_project_or_404(db, project_id)
    if project.builder_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Только бригадир-владелец проекта может выполнить это действие",
        )
    return project


@app.get("/")
def read_root():
    return {"message": "Бэк работает"}


@app.get("/me", response_model=schemas.UserResponse)
def read_current_user(current_user: models.User = Depends(get_current_user)):
    return current_user


@app.get("/check-db")
def check_db(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        return {"status": "success"}
    except Exception:
        logger.exception("Database health check failed")
        return {"status": "error"}


@app.post("/register", response_model=schemas.UserResponse)
def register_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Данный email уже зарегистрирован!")

    hashed_password = auth.get_password_hash(user.password)
    new_user = models.User(email=user.email, password_hash=hashed_password, role=user.role)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


@app.post("/login")
def login_user(user: schemas.UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if not db_user or not auth.verify_password(user.password, db_user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Неверный email или пароль")

    access_token = auth.create_access_token(
        data={"sub": db_user.email, "role": db_user.role.value, "id": db_user.id}
    )
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": db_user.role.value,
    }


@app.post(
    "/projects",
    response_model=schemas.ProjectResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_project(
    project: schemas.ProjectCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    require_builder(current_user)
    new_project = models.Project(
        title=project.title,
        address=project.address,
        area=project.area,
        work_type=project.work_type,
        start_date=project.start_date,
        material_budget=project.material_budget,
        status=models.ProjectStatus.ACTIVE,
        builder_id=current_user.id,
        invite_code=generate_invite_code(db),
    )
    db.add(new_project)
    db.commit()
    db.refresh(new_project)
    return new_project


@app.get("/projects", response_model=list[schemas.ProjectResponse])
def list_projects(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return (
        db.query(models.Project)
        .filter(
            or_(
                models.Project.builder_id == current_user.id,
                models.Project.client_id == current_user.id,
            )
        )
        .order_by(models.Project.id)
        .all()
    )


@app.get("/projects/{project_id}", response_model=schemas.ProjectResponse)
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    project = get_project_or_404(db, project_id)
    if current_user.id not in (project.builder_id, project.client_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Нет доступа к проекту",
        )
    return project


@app.patch("/projects/{project_id}", response_model=schemas.ProjectResponse)
def update_project(
    project_id: int,
    project_data: schemas.ProjectUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    project = get_owned_project(db, project_id, current_user)
    updates = project_data.model_dump(exclude_unset=True, exclude_none=True)
    for field, value in updates.items():
        setattr(project, field, value)
    db.commit()
    db.refresh(project)
    return project


@app.delete("/projects/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    project = get_owned_project(db, project_id, current_user)
    db.delete(project)
    db.commit()


@app.post("/projects/{project_id}/invite", response_model=schemas.InviteCodeResponse)
def regenerate_invite_code(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    project = get_owned_project(db, project_id, current_user)
    project.invite_code = generate_invite_code(db)
    db.commit()
    db.refresh(project)
    return {"invite_code": project.invite_code}


@app.post("/invites/{code}/accept", response_model=schemas.ProjectResponse)
def accept_invite(
    code: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    require_client(current_user)
    normalized_code = code.strip().upper()
    project = (
        db.query(models.Project)
        .filter(models.Project.invite_code == normalized_code)
        .first()
    )
    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Приглашение не найдено",
        )
    if project.client_id is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="У проекта уже есть заказчик",
        )
    project.client_id = current_user.id
    db.commit()
    db.refresh(project)
    return project
