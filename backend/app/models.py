from datetime import datetime
from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped,mapped_column
from .database import Base
class User(Base):
 __tablename__="users"
 id:Mapped[int]=mapped_column(primary_key=True)
 email:Mapped[str]=mapped_column(String(255),unique=True,index=True)
 full_name:Mapped[str]=mapped_column(String(255))
 password_hash:Mapped[str]=mapped_column(String(255))
 role:Mapped[str]=mapped_column(String(20),default="student")
 is_active:Mapped[bool]=mapped_column(Boolean,default=True)
 created_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow)
class Document(Base):
 __tablename__="documents"
 id:Mapped[int]=mapped_column(primary_key=True)
 owner_id:Mapped[int]=mapped_column(ForeignKey("users.id"),index=True)
 title:Mapped[str]=mapped_column(String(255))
 filename:Mapped[str]=mapped_column(String(255))
 mime_type:Mapped[str]=mapped_column(String(100))
 text:Mapped[str]=mapped_column(Text)
 created_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow)
class Conversation(Base):
 __tablename__="conversations"
 id:Mapped[int]=mapped_column(primary_key=True)
 owner_id:Mapped[int]=mapped_column(ForeignKey("users.id"),index=True)
 title:Mapped[str]=mapped_column(String(255))
 messages:Mapped[str]=mapped_column(Text,default="[]")
 created_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow)
class PastQuestion(Base):
 __tablename__="past_questions"
 id:Mapped[int]=mapped_column(primary_key=True)
 title:Mapped[str]=mapped_column(String(255))
 course:Mapped[str]=mapped_column(String(255))
 faculty:Mapped[str]=mapped_column(String(255))
 year:Mapped[int]=mapped_column(Integer)
 filename:Mapped[str]=mapped_column(String(255))
 created_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow)
