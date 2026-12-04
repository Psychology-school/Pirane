from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session
from .db import get_db
from .models import User, Role
from .deps import current_user
from .piraneh_models import (
    PlannerTask, TrainingProgress, BookingSession, DirectMessage,
    UserProfileNote, CoupleCycle, ChildGrowthProfile, CoachProfile,
    LibraryResource, EditorialPost
)

router = APIRouter(prefix="/piraneh", tags=["piraneh"])

class PlannerIn(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    category: str = Field(default="مسیر رشد", max_length=80)

class TrainingIn(BaseModel):
    title: str = Field(min_length=2, max_length=160)
    description: str = ""
    progress: int = Field(default=10, ge=0, le=100)

class BookingIn(BaseModel):
    client_name: str = Field(min_length=2, max_length=160)
    provider_name: str = Field(min_length=2, max_length=160)
    slot_label: str = Field(min_length=2, max_length=160)

class MessageIn(BaseModel):
    recipient_label: str = Field(min_length=2, max_length=160)
    body: str = Field(min_length=1, max_length=4000)

class ProfileNoteIn(BaseModel):
    display_name: str = ""
    active_goal: str = ""
    growth_notes: str = ""

class CoupleIn(BaseModel):
    trigger_text: str = Field(min_length=2, max_length=200)
    shared_need: str = Field(min_length=2, max_length=200)
    joint_step: str = Field(min_length=2, max_length=240)

class ChildIn(BaseModel):
    child_alias: str = Field(min_length=1, max_length=120)
    age_stage: str = Field(min_length=1, max_length=120)
    focus_area: str = Field(min_length=1, max_length=160)
    parent_summary: str = ""

class CoachIn(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    area: str = Field(min_length=2, max_length=180)
    coaching_plan: str = ""

class LibraryIn(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    kind: str = Field(min_length=2, max_length=80)
    summary: str = ""

class ContentIn(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    source: str = Field(default="تولید محتوای پیرانه", max_length=160)
    body: str = Field(min_length=2, max_length=8000)

@router.get("/planner")
def list_planner(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(PlannerTask).where(PlannerTask.user_id == user.id).order_by(PlannerTask.id.desc())).all()
    return [{"id": r.id, "title": r.title, "category": r.category, "done": r.done} for r in rows]

@router.post("/planner", status_code=201)
def create_planner(data: PlannerIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = PlannerTask(user_id=user.id, title=data.title.strip(), category=data.category.strip() or "مسیر رشد")
    db.add(row); db.commit(); db.refresh(row)
    return {"id": row.id, "title": row.title, "category": row.category, "done": row.done}

@router.post("/planner/{task_id}/toggle")
def toggle_planner(task_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = db.get(PlannerTask, task_id)
    if not row or row.user_id != user.id:
        raise HTTPException(404, "مورد پیدا نشد")
    row.done = not row.done
    db.commit()
    return {"id": row.id, "done": row.done}

@router.get("/training")
def list_training(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(TrainingProgress).where(TrainingProgress.user_id == user.id).order_by(TrainingProgress.id.asc())).all()
    return [{"id": r.id, "title": r.title, "description": r.description, "progress": r.progress} for r in rows]

@router.post("/training", status_code=201)
def create_training(data: TrainingIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = TrainingProgress(user_id=user.id, title=data.title.strip(), description=data.description, progress=data.progress)
    db.add(row); db.commit(); db.refresh(row)
    return {"id": row.id, "title": row.title, "description": row.description, "progress": row.progress}

@router.post("/training/{tr_id}/step")
def step_training(tr_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = db.get(TrainingProgress, tr_id)
    if not row or row.user_id != user.id:
        raise HTTPException(404, "تمرین پیدا نشد")
    row.progress = min(100, row.progress + 10)
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    return {"id": row.id, "progress": row.progress}

@router.get("/bookings")
def list_bookings(user: User = Depends(current_user), db: Session = Depends(get_db)):
    if user.role == Role.admin:
        rows = db.scalars(select(BookingSession).order_by(BookingSession.id.desc())).all()
    else:
        rows = db.scalars(select(BookingSession).where(BookingSession.user_id == user.id).order_by(BookingSession.id.desc())).all()
    return [{"id": r.id, "client_name": r.client_name, "provider_name": r.provider_name, "slot_label": r.slot_label, "status": r.status} for r in rows]

@router.post("/bookings", status_code=201)
def create_booking(data: BookingIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = BookingSession(user_id=user.id, client_name=data.client_name.strip(), provider_name=data.provider_name.strip(), slot_label=data.slot_label.strip(), status="pending")
    db.add(row); db.commit(); db.refresh(row)
    return {"id": row.id, "client_name": row.client_name, "provider_name": row.provider_name, "slot_label": row.slot_label, "status": row.status}

@router.post("/bookings/{booking_id}/confirm")
def confirm_booking(booking_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = db.get(BookingSession, booking_id)
    if not row:
        raise HTTPException(404, "نوبت پیدا نشد")
    if user.role not in (Role.admin, Role.therapist) and row.user_id != user.id:
        raise HTTPException(403, "دسترسی غیرمجاز")
    row.status = "confirmed"
    db.commit()
    return {"id": row.id, "status": row.status}

@router.get("/messages")
def list_messages(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(DirectMessage).where(DirectMessage.sender_user_id == user.id).order_by(DirectMessage.id.desc())).all()
    return [{"id": r.id, "recipient_label": r.recipient_label, "body": r.body, "unread": r.unread} for r in rows]

@router.post("/messages", status_code=201)
def create_message(data: MessageIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = DirectMessage(sender_user_id=user.id, recipient_label=data.recipient_label.strip(), body=data.body.strip(), unread=True)
    db.add(row); db.commit(); db.refresh(row)
    return {"id": row.id, "recipient_label": row.recipient_label, "body": row.body, "unread": row.unread}

@router.get("/profile")
def get_profile_note(user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = db.scalar(select(UserProfileNote).where(UserProfileNote.user_id == user.id))
    if not row:
        return {"display_name": user.full_name, "active_goal": "", "growth_notes": ""}
    return {"display_name": row.display_name, "active_goal": row.active_goal, "growth_notes": row.growth_notes}

@router.put("/profile")
def upsert_profile_note(data: ProfileNoteIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = db.scalar(select(UserProfileNote).where(UserProfileNote.user_id == user.id))
    if not row:
        row = UserProfileNote(user_id=user.id, display_name=data.display_name, active_goal=data.active_goal, growth_notes=data.growth_notes)
        db.add(row)
    else:
        row.display_name = data.display_name
        row.active_goal = data.active_goal
        row.growth_notes = data.growth_notes
        row.updated_at = datetime.now(timezone.utc)
    db.commit()
    return {"ok": True}

@router.get("/couple")
def list_couple(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(CoupleCycle).where(CoupleCycle.user_id == user.id).order_by(CoupleCycle.id.desc())).all()
    return [{"id": r.id, "trigger_text": r.trigger_text, "shared_need": r.shared_need, "joint_step": r.joint_step} for r in rows]

@router.post("/couple", status_code=201)
def create_couple(data: CoupleIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = CoupleCycle(user_id=user.id, trigger_text=data.trigger_text.strip(), shared_need=data.shared_need.strip(), joint_step=data.joint_step.strip())
    db.add(row); db.commit(); db.refresh(row)
    return {"id": row.id, "trigger_text": row.trigger_text, "shared_need": row.shared_need, "joint_step": row.joint_step}

@router.get("/children")
def list_children(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(ChildGrowthProfile).where(ChildGrowthProfile.guardian_user_id == user.id).order_by(ChildGrowthProfile.id.desc())).all()
    return [{"id": r.id, "child_alias": r.child_alias, "age_stage": r.age_stage, "focus_area": r.focus_area, "parent_summary": r.parent_summary} for r in rows]

@router.post("/children", status_code=201)
def create_child(data: ChildIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = ChildGrowthProfile(guardian_user_id=user.id, child_alias=data.child_alias.strip(), age_stage=data.age_stage.strip(), focus_area=data.focus_area.strip(), parent_summary=data.parent_summary.strip())
    db.add(row); db.commit(); db.refresh(row)
    return {"id": row.id, "child_alias": row.child_alias, "age_stage": row.age_stage, "focus_area": row.focus_area, "parent_summary": row.parent_summary}

@router.get("/coaches")
def list_coaches(db: Session = Depends(get_db)):
    rows = db.scalars(select(CoachProfile).order_by(CoachProfile.id.asc())).all()
    return [{"id": r.id, "name": r.name, "area": r.area, "coaching_plan": r.coaching_plan} for r in rows]

@router.post("/coaches", status_code=201)
def create_coach(data: CoachIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if user.role not in (Role.admin, Role.therapist):
        raise HTTPException(403, "فقط مدیر یا متخصص مجاز به ثبت مربی است")
    row = CoachProfile(name=data.name.strip(), area=data.area.strip(), coaching_plan=data.coaching_plan.strip(), created_by=user.id)
    db.add(row); db.commit(); db.refresh(row)
    return {"id": row.id, "name": row.name, "area": row.area, "coaching_plan": row.coaching_plan}

@router.get("/library")
def list_library(db: Session = Depends(get_db)):
    rows = db.scalars(select(LibraryResource).order_by(LibraryResource.id.asc())).all()
    return [{"id": r.id, "title": r.title, "kind": r.kind, "summary": r.summary} for r in rows]

@router.post("/library", status_code=201)
def create_library(data: LibraryIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row = LibraryResource(title=data.title.strip(), kind=data.kind.strip(), summary=data.summary.strip(), created_by=user.id)
    db.add(row); db.commit(); db.refresh(row)
    return {"id": row.id, "title": row.title, "kind": row.kind, "summary": row.summary}

@router.get("/content")
def list_content(db: Session = Depends(get_db)):
    rows = db.scalars(select(EditorialPost).order_by(EditorialPost.id.desc())).all()
    return [{"id": r.id, "title": r.title, "source": r.source, "body": r.body, "status": r.status} for r in rows]

@router.post("/content", status_code=201)
def create_content(data: ContentIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if user.role not in (Role.admin, Role.therapist):
        raise HTTPException(403, "فقط مدیر یا درمانگر مجاز به ایجاد محتوا است")
    row = EditorialPost(title=data.title.strip(), source=data.source.strip(), body=data.body.strip(), status="draft", author_id=user.id)
    db.add(row); db.commit(); db.refresh(row)
    return {"id": row.id, "title": row.title, "source": row.source, "body": row.body, "status": row.status}

@router.post("/content/{post_id}/publish")
def publish_content(post_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if user.role not in (Role.admin, Role.therapist):
        raise HTTPException(403, "دسترسی کافی ندارید")
    row = db.get(EditorialPost, post_id)
    if not row:
        raise HTTPException(404, "محتوا پیدا نشد")
    row.status = "published"
    db.commit()
    return {"id": row.id, "status": row.status}
