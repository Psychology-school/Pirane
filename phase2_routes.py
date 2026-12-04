from __future__ import annotations
import json
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, Header
from pydantic import BaseModel, Field
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from .db import get_db
from .models import User, Role, Event
from .deps import current_user
from .phase2_models import Consent, AuditEvent, MembershipPlan, Membership, Wallet, WalletEntry, EventRegistration, Assessment, AssessmentResponse, Course, CourseEnrollment, ClubGroup, AgentTask

router = APIRouter()
class ConsentIn(BaseModel):
    purpose: str = Field(min_length=2, max_length=100)
    policy_version: str = Field(min_length=1, max_length=40)
    granted: bool
class SubscribeIn(BaseModel): plan_code: str
class CreditIn(BaseModel):
    user_id: int
    amount_minor: int = Field(gt=0)
    description: str = Field(min_length=2, max_length=240)
class AssessmentIn(BaseModel):
    code: str = Field(min_length=2, max_length=100)
    title: str = Field(min_length=2, max_length=180)
    description: str = ''
    version: str = '1.0'
    is_screening: bool = True
class AnswersIn(BaseModel): answers: dict
class CourseIn(BaseModel):
    title: str = Field(min_length=2, max_length=180)
    description: str = ''
    price_minor: int = Field(default=0, ge=0)
class GroupIn(BaseModel):
    title: str = Field(min_length=2, max_length=160)
    description: str = ''
    visibility: str = Field(default='members', pattern='^(members|private|public)$')
class AgentTaskIn(BaseModel):
    task_type: str = Field(min_length=2, max_length=80)
    payload: dict

def audit(db, user_id, action, resource, resource_id=None):
    db.add(AuditEvent(actor_user_id=user_id, action=action, resource_type=resource, resource_id=str(resource_id) if resource_id is not None else None))
def wallet_for(user_id, db):
    wallet = db.scalar(select(Wallet).where(Wallet.user_id == user_id))
    if wallet is None:
        wallet = Wallet(user_id=user_id, currency='IRR'); db.add(wallet); db.flush()
    return wallet

@router.get('/consents')
def consents(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Consent).where(Consent.user_id == user.id).order_by(Consent.created_at.desc()))
    return [{'id':r.id,'purpose':r.purpose,'policy_version':r.policy_version,'granted':r.granted,'created_at':r.created_at.isoformat()} for r in rows]
@router.post('/consents', status_code=201)
def set_consent(data: ConsentIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    row=Consent(user_id=user.id, **data.model_dump()); db.add(row); audit(db,user.id,'consent.recorded','consent',data.purpose); db.commit(); db.refresh(row)
    return {'id':row.id,'granted':row.granted}

@router.get('/membership/plans')
def plans(db: Session = Depends(get_db)):
    rows=db.scalars(select(MembershipPlan).where(MembershipPlan.active.is_(True)))
    return [{'code':p.code,'title':p.title,'duration_days':p.duration_days,'price_minor':p.price_minor,'currency':p.currency} for p in rows]
@router.post('/membership/subscribe', status_code=202)
def subscribe(data: SubscribeIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    plan=db.scalar(select(MembershipPlan).where(MembershipPlan.code==data.plan_code, MembershipPlan.active.is_(True)))
    if not plan: raise HTTPException(404,'پلن عضویت پیدا نشد')
    start=datetime.now(timezone.utc); m=Membership(user_id=user.id,plan_id=plan.id,starts_at=start,ends_at=start+timedelta(days=plan.duration_days),status='awaiting_payment')
    db.add(m); audit(db,user.id,'membership.requested','membership',m.id); db.commit(); db.refresh(m)
    return {'membership_id':m.id,'status':m.status,'note':'فعال‌سازی فقط پس از webhook معتبر درگاه انجام می‌شود.'}

@router.get('/wallet')
def wallet(user: User = Depends(current_user), db: Session = Depends(get_db)):
    w=wallet_for(user.id,db); balance=db.scalar(select(func.coalesce(func.sum(WalletEntry.amount_minor),0)).where(WalletEntry.wallet_id==w.id)); db.commit()
    return {'currency':w.currency,'balance_minor':int(balance or 0)}
@router.get('/wallet/ledger')
def ledger(user: User = Depends(current_user), db: Session = Depends(get_db)):
    w=wallet_for(user.id,db); rows=db.scalars(select(WalletEntry).where(WalletEntry.wallet_id==w.id).order_by(WalletEntry.created_at.desc()).limit(100)); db.commit()
    return [{'id':x.id,'amount_minor':x.amount_minor,'type':x.entry_type,'description':x.description,'created_at':x.created_at.isoformat()} for x in rows]
@router.post('/wallet/credit', status_code=201)
def credit(data: CreditIn, user: User = Depends(current_user), db: Session = Depends(get_db), idempotency_key: str = Header(..., alias='Idempotency-Key')):
    if user.role != Role.admin: raise HTTPException(403,'فقط مدیر مجاز است')
    if db.scalar(select(WalletEntry).where(WalletEntry.idempotency_key==idempotency_key)): raise HTTPException(409,'درخواست تکراری است')
    target=db.get(User,data.user_id)
    if not target: raise HTTPException(404,'کاربر پیدا نشد')
    w=wallet_for(target.id,db); db.add(WalletEntry(wallet_id=w.id,amount_minor=data.amount_minor,entry_type='credit',description=data.description,idempotency_key=idempotency_key)); audit(db,user.id,'wallet.credit','user',target.id); db.commit()
    return {'ok':True}

@router.post('/events/{event_id}/registrations', status_code=201)
def event_register(event_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if not db.get(Event,event_id): raise HTTPException(404,'رویداد پیدا نشد')
    row=db.scalar(select(EventRegistration).where(EventRegistration.event_id==event_id,EventRegistration.user_id==user.id))
    if row: return {'registration_id':row.id,'status':row.status}
    row=EventRegistration(event_id=event_id,user_id=user.id); db.add(row); audit(db,user.id,'event.registered','event',event_id); db.commit(); db.refresh(row)
    return {'registration_id':row.id,'status':row.status}

@router.get('/assessments')
def assessments(db: Session = Depends(get_db)):
    rows=db.scalars(select(Assessment).where(Assessment.active.is_(True)))
    return [{'id':a.id,'code':a.code,'title':a.title,'version':a.version,'description':a.description,'is_screening':a.is_screening} for a in rows]
@router.post('/assessments',status_code=201)
def add_assessment(data: AssessmentIn,user: User=Depends(current_user),db: Session=Depends(get_db)):
    if user.role != Role.admin: raise HTTPException(403,'فقط مدیر مجاز است')
    if db.scalar(select(Assessment).where(Assessment.code==data.code)): raise HTTPException(409,'کد تکراری است')
    a=Assessment(**data.model_dump(),active=False); db.add(a); audit(db,user.id,'assessment.created','assessment',data.code); db.commit(); db.refresh(a)
    return {'id':a.id,'active':a.active,'note':'آزمون تا بررسی مجوز و روش نمره‌گذاری غیرفعال می‌ماند.'}
@router.post('/assessments/{assessment_id}/responses',status_code=201)
def assessment_response(assessment_id:int,data:AnswersIn,user:User=Depends(current_user),db:Session=Depends(get_db)):
    a=db.get(Assessment,assessment_id)
    if not a or not a.active: raise HTTPException(404,'آزمون فعال پیدا نشد')
    row=AssessmentResponse(assessment_id=a.id,user_id=user.id,answers_json=json.dumps(data.answers,ensure_ascii=False)); db.add(row); audit(db,user.id,'assessment.submitted','assessment',a.id); db.commit(); db.refresh(row)
    return {'response_id':row.id,'status':'submitted','scoring':'not_configured'}

@router.get('/school/courses')
def courses(db:Session=Depends(get_db)):
    rows=db.scalars(select(Course).where(Course.published.is_(True)))
    return [{'id':c.id,'title':c.title,'description':c.description,'price_minor':c.price_minor} for c in rows]
@router.post('/school/courses',status_code=201)
def create_course(data:CourseIn,user:User=Depends(current_user),db:Session=Depends(get_db)):
    if user.role not in (Role.admin,Role.therapist): raise HTTPException(403,'دسترسی کافی ندارید')
    c=Course(**data.model_dump(),instructor_id=user.id,published=False); db.add(c); audit(db,user.id,'course.created','course',c.id); db.commit(); db.refresh(c)
    return {'id':c.id,'published':c.published}
@router.post('/school/courses/{course_id}/enroll',status_code=201)
def enroll(course_id:int,user:User=Depends(current_user),db:Session=Depends(get_db)):
    c=db.get(Course,course_id)
    if not c or not c.published: raise HTTPException(404,'دوره منتشرشده پیدا نشد')
    e=db.scalar(select(CourseEnrollment).where(CourseEnrollment.course_id==course_id,CourseEnrollment.user_id==user.id))
    if e:return {'enrollment_id':e.id,'status':e.status}
    e=CourseEnrollment(course_id=course_id,user_id=user.id); db.add(e); audit(db,user.id,'course.enrolled','course',course_id); db.commit(); db.refresh(e)
    return {'enrollment_id':e.id,'status':e.status}

@router.get('/club/groups')
def groups(db:Session=Depends(get_db)):
    rows=db.scalars(select(ClubGroup).where(ClubGroup.visibility!='private'))
    return [{'id':g.id,'title':g.title,'description':g.description,'visibility':g.visibility} for g in rows]
@router.post('/club/groups',status_code=201)
def create_group(data:GroupIn,user:User=Depends(current_user),db:Session=Depends(get_db)):
    g=ClubGroup(**data.model_dump(),created_by=user.id); db.add(g); audit(db,user.id,'club.group.created','club_group',g.id); db.commit(); db.refresh(g)
    return {'id':g.id,'title':g.title}

@router.post('/ai/chat')
def ai_chat(user:User=Depends(current_user)):
    raise HTTPException(503,'دستیار هوشمند تا تعیین provider، رضایت و سیاست ایمنی فعال نمی‌شود.')
@router.post('/agent/tasks',status_code=202)
def propose_task(data:AgentTaskIn,user:User=Depends(current_user),db:Session=Depends(get_db)):
    task=AgentTask(user_id=user.id,task_type=data.task_type,payload_json=json.dumps(data.payload,ensure_ascii=False),status='awaiting_approval'); db.add(task); audit(db,user.id,'agent.proposed','agent_task',task.id); db.commit(); db.refresh(task)
    return {'task_id':task.id,'status':task.status,'requires_approval':True}
@router.post('/agent/tasks/{task_id}/approve')
def approve_task(task_id:int,user:User=Depends(current_user),db:Session=Depends(get_db)):
    task=db.get(AgentTask,task_id)
    if not task or task.user_id!=user.id: raise HTTPException(404,'درخواست پیدا نشد')
    if task.status!='awaiting_approval': raise HTTPException(409,'وضعیت درخواست قابل تأیید نیست')
    task.status='approved'; task.approved_at=datetime.now(timezone.utc); audit(db,user.id,'agent.approved','agent_task',task.id); db.commit()
    return {'task_id':task.id,'status':task.status,'note':'اجرای واقعی نیازمند worker و ابزارهای مجاز است.'}

class AgentTaskIn(BaseModel):
    task_type: str = Field(min_length=2, max_length=80)
    payload: dict
