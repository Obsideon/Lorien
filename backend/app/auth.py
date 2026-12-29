import os
from datetime import datetime,timedelta,timezone
from fastapi import Depends,HTTPException,status
from fastapi.security import HTTPAuthorizationCredentials,HTTPBearer
from jose import jwt,JWTError
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from .database import get_db
from .models import User
SECRET=os.getenv("LORIEN_JWT_SECRET","development-change-me")
pwd=CryptContext(schemes=["bcrypt"],deprecated="auto")
bearer=HTTPBearer()
def hash_password(v:str)->str:return pwd.hash(v)
def verify_password(v:str,h:str)->bool:return pwd.verify(v,h)
def token(uid:int)->str:return jwt.encode({"sub":str(uid),"exp":datetime.now(timezone.utc)+timedelta(days=7)},SECRET,algorithm="HS256")
def current_user(c:HTTPAuthorizationCredentials=Depends(bearer),db:Session=Depends(get_db))->User:
 try: uid=int(jwt.decode(c.credentials,SECRET,algorithms=["HS256"]).get("sub",""))
 except (JWTError,ValueError): raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,detail="Invalid or expired session")
 u=db.get(User,uid)
 if not u or not u.is_active: raise HTTPException(status_code=401,detail="User unavailable")
 return u
