from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
import jwt
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field
from pwdlib import PasswordHash
from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import settings
from .db import Base, engine, get_db
from .deps import current_user
from .models import User, Event, Role
from . import phase2_models
from . import piraneh_models
from .phase2_routes import router as phase2_router
from .piraneh_routes import router as piraneh_router

pwd = PasswordHash.recommended()

class Register(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=160)
    password: str = Field(min_length=8, max_length=128)

class Login(BaseModel):
    email: EmailStr
    password: str

class EventInput(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    description: str = ""
    event_type: str = Field(pattern="^(online|in_person)$")
    access_type: str = Field(pattern="^(free|paid)$")
    starts_at: datetime

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield

app = FastAPI(title="Piraneh API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[x.strip() for x in settings.cors_origins.split(",") if x.strip()],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Idempotency-Key"],
)

app.include_router(phase2_router)
app.include_router(piraneh_router)

@app.get("/health")
def health():
    return {"status": "ok", "service": "piraneh-api"}

@app.post("/auth/register", status_code=201)
def register(data: Register, db: Session = Depends(get_db)):
    email = data.email.lower().strip()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(409, "ایمیل تکراری است")
    user = User(
        email=email,
        full_name=data.full_name.strip(),
        password_hash=pwd.hash(data.password),
        role=Role.client,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"id": user.id, "email": user.email, "full_name": user.full_name, "role": user.role.value}

@app.post("/auth/login")
def login(data: Login, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == data.email.lower().strip()))
    if not user or not user.is_active or not pwd.verify(data.password, user.password_hash):
        raise HTTPException(401, "ایمیل یا گذرواژه صحیح نیست")
    now = datetime.now(timezone.utc)
    exp = now + timedelta(minutes=settings.access_token_minutes)
    token = jwt.encode(
        {"sub": str(user.id), "role": user.role.value, "iss": settings.jwt_issuer, "iat": now, "exp": exp},
        settings.jwt_secret,
        algorithm="HS256",
    )
    return {"access_token": token, "token_type": "bearer", "expires_in": settings.access_token_minutes * 60}

@app.get("/auth/me")
def me(user: User = Depends(current_user)):
    return {"id": user.id, "email": user.email, "full_name": user.full_name, "role": user.role.value}

@app.get("/events")
def events(db: Session = Depends(get_db)):
    rows = db.scalars(select(Event).order_by(Event.starts_at.asc()).limit(100)).all()
    return [
        {
            "id": e.id,
            "title": e.title,
            "description": e.description,
            "event_type": e.event_type,
            "access_type": e.access_type,
            "starts_at": e.starts_at.isoformat(),
        }
        for e in rows
    ]

@app.post("/events", status_code=201)
def create_event(data: EventInput, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if user.role not in (Role.admin, Role.therapist):
        raise HTTPException(403, "دسترسی کافی ندارید")
    if data.starts_at.tzinfo is None:
        raise HTTPException(422, "زمان باید منطقه زمانی داشته باشد")
    event = Event(**data.model_dump(), created_by=user.id)
    db.add(event)
    db.commit()
    db.refresh(event)
    return {"id": event.id, "title": event.title, "starts_at": event.starts_at.isoformat()}
