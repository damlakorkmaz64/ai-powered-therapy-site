# app/schemas.py

from pydantic import BaseModel, EmailStr
from typing import Optional

# Mevcut modeller...

class EntryRequest(BaseModel):
    text: str
    mood: int
    stress: int

class EntryResponse(BaseModel):
    sentiment: str
    emotions: list
    suggestions: list

class TherapyRequest(BaseModel):
    user_input: str
    previous_context: Optional[str] = None

class TherapyResponse(BaseModel):
    ai_response: str

# Yeni eklenen modeller

class UserCreate(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None


