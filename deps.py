from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
import jwt
from .config import settings
from .db import get_db
from .models import User

oauth = OAuth2PasswordBearer(tokenUrl="/auth/login")

def current_user(token: str = Depends(oauth), db: Session = Depends(get_db)) -> User:
    try:
        data = jwt.decode(token, settings.jwt_secret, algorithms=["HS256"], issuer=settings.jwt_issuer)
        user = db.get(User, int(data["sub"]))
    except Exception:
        raise HTTPException(status_code=401, detail="ورود معتبر نیست")
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="حساب غیرفعال است")
    return user
