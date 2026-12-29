import io,json,os
from fastapi import Depends,FastAPI,File,HTTPException,UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel,EmailStr
from sqlalchemy.orm import Session
from pypdf import PdfReader
from docx import Document as Docx
from .database import Base,engine,get_db
from .models import User,Document,Conversation
from .auth import current_user,hash_password,verify_password,token
Base.metadata.create_all(bind=engine)
app=FastAPI(title="Lorien API",version="1.0")
frontend_origin=os.getenv("LORIEN_FRONTEND_URL","http://localhost:5173")
app.add_middleware(CORSMiddleware,allow_origins=[frontend_origin,"http://localhost:5173","http://127.0.0.1:5173"],allow_credentials=True,allow_methods=["*"],allow_headers=["*"])
class Register(BaseModel): email:EmailStr; password:str; full_name:str
class Login(BaseModel): email:EmailStr; password:str
class Auth(BaseModel): access_token:str; token_type:str="bearer"; user:dict
class Chat(BaseModel): message:str; document_id:int|None=None
class Conv(BaseModel): title:str="New conversation"; messages:list[dict]=[]
class TTS(BaseModel): text:str; voice:str="21m00Tcm4TlvD1a8hQx"
def ud(u): return {"id":u.id,"email":u.email,"full_name":u.full_name,"role":u.role}
@app.get("/health")
def health(): return {"status":"ok"}
@app.post("/auth/register",response_model=Auth)
def register(x:Register,db:Session=Depends(get_db)):
 if len(x.password)<8: raise HTTPException(400,"Password must contain at least 8 characters")
 if db.query(User).filter(User.email==str(x.email).lower()).first(): raise HTTPException(409,"Account already exists")
 u=User(email=str(x.email).lower(),full_name=x.full_name.strip(),password_hash=hash_password(x.password));db.add(u);db.commit();db.refresh(u)
 return {"access_token":token(u.id),"user":ud(u)}
@app.post("/auth/login",response_model=Auth)
def login(x:Login,db:Session=Depends(get_db)):
 u=db.query(User).filter(User.email==str(x.email).lower()).first()
 if not u or not verify_password(x.password,u.password_hash): raise HTTPException(401,"Incorrect email or password")
 return {"access_token":token(u.id),"user":ud(u)}
@app.get("/auth/me")
def me(u:User=Depends(current_user)): return ud(u)
def extract(file:UploadFile,data:bytes)->str:
 name=(file.filename or "").lower()
 if name.endswith(".pdf"): return "\n".join(p.extract_text() or "" for p in PdfReader(io.BytesIO(data)).pages)
 if name.endswith(".docx"): return "\n".join(p.text for p in Docx(io.BytesIO(data)).paragraphs)
 return data.decode("utf-8",errors="replace")
@app.post("/documents")
async def upload(file:UploadFile=File(...),u:User=Depends(current_user),db:Session=Depends(get_db)):
 data=await file.read()
 if len(data)>15_000_000: raise HTTPException(413,"Maximum file size is 15MB")
 text=extract(file,data)
 d=Document(owner_id=u.id,title=(file.filename or "Document").rsplit(".",1)[0],filename=file.filename or "document",mime_type=file.content_type or "text/plain",text=text)
 db.add(d);db.commit();db.refresh(d)
 return {"id":d.id,"title":d.title,"filename":d.filename,"characters":len(text)}
@app.get("/documents")
def docs(u:User=Depends(current_user),db:Session=Depends(get_db)): return [{"id":d.id,"title":d.title,"filename":d.filename,"characters":len(d.text),"created_at":d.created_at.isoformat()} for d in db.query(Document).filter(Document.owner_id==u.id).order_by(Document.id.desc()).all()]
@app.get("/documents/{id}")
def doc(id:int,u:User=Depends(current_user),db:Session=Depends(get_db)):
 d=db.query(Document).filter(Document.id==id,Document.owner_id==u.id).first()
 if not d: raise HTTPException(404,"Document unavailable")
 return {"id":d.id,"title":d.title,"text":d.text}
@app.delete("/documents/{id}")
def delete_doc(id:int,u:User=Depends(current_user),db:Session=Depends(get_db)):
 d=db.query(Document).filter(Document.id==id,Document.owner_id==u.id).first()
 if not d: raise HTTPException(404,"Document unavailable")
 db.delete(d);db.commit();return {"ok":True}
@app.post("/chat")
def chat(x:Chat,u:User=Depends(current_user),db:Session=Depends(get_db)):
 context=""
 if x.document_id:
  d=db.query(Document).filter(Document.id==x.document_id,Document.owner_id==u.id).first()
  if not d: raise HTTPException(404,"Document unavailable")
  context=d.text[:12000]
 key=os.getenv("OPENAI_API_KEY")
 if key:
  import httpx
  r=httpx.post("https://api.openai.com/v1/chat/completions",headers={"Authorization":f"Bearer {key}"},json={"model":os.getenv("OPENAI_MODEL","gpt-4o-mini"),"messages":[{"role":"system","content":"You are Lorien, an academic tutor. Use supplied document context first."},{"role":"user","content":f"CONTEXT:\n{context}\n\nQUESTION:\n{x.message}"}]},timeout=45)
  r.raise_for_status();return {"answer":r.json()["choices"][0]["message"]["content"],"source":"online"}
 return {"answer":"Online AI is not configured. Initialize WebLLM in the browser for genuine offline inference, or set OPENAI_API_KEY for online AI.","source":"unavailable"}
@app.post("/tts")
def tts(x:TTS):
 key=os.getenv("ELEVENLABS_API_KEY")
 if not key: raise HTTPException(503,"ELEVENLABS_API_KEY is not configured")
 import httpx
 r=httpx.post(f"https://api.elevenlabs.io/v1/text-to-speech/{x.voice}",headers={"xi-api-key":key,"Content-Type":"application/json"},json={"text":x.text,"model_id":"eleven_multilingual_v2"},timeout=60)
 r.raise_for_status();return Response(content=r.content,media_type="audio/mpeg")
@app.get("/conversations")
def conversations(u:User=Depends(current_user),db:Session=Depends(get_db)): return [{"id":c.id,"title":c.title,"messages":json.loads(c.messages),"created_at":c.created_at.isoformat()} for c in db.query(Conversation).filter(Conversation.owner_id==u.id).order_by(Conversation.id.desc()).all()]
@app.post("/conversations")
def save_conv(x:Conv,u:User=Depends(current_user),db:Session=Depends(get_db)):
 c=Conversation(owner_id=u.id,title=x.title,messages=json.dumps(x.messages));db.add(c);db.commit();db.refresh(c);return {"id":c.id}
