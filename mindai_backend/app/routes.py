from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from schemas import (
    EntryRequest, EntryResponse,
    TherapyRequest, TherapyResponse,
    UserCreate, Token
)
from services import (
    fake_users_db, get_password_hash,
    authenticate_user, create_access_token
)
from services import analyze_entry, mini_therapy_entry
from passlib.context import CryptContext
from typing import Optional
from datetime import datetime, timedelta
from jose import jwt

# Secret key and algorithm for JWT
SECRET_KEY = "your-secret-key"
ALGORITHM = "HS256"

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=30)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

# Simple in-memory user database for demonstration purposes


router = APIRouter()

@router.post("/analyze", response_model=EntryResponse)
async def analyze(entry: EntryRequest):
    result = await analyze_entry(entry.dict())
    if result is None:
        raise HTTPException(status_code=500, detail="OpenAI API'den geçerli JSON yanıt alınamadı.")
    return result

@router.post("/mini_therapy", response_model=TherapyResponse)
async def mini_therapy(request: TherapyRequest):
    result = await mini_therapy_entry(request.dict())
    return TherapyResponse(ai_response=result['ai_response'])


# --- Yeni eklenen register endpointi ---
@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(user: UserCreate):
    if user.email in fake_users_db:
        raise HTTPException(status_code=400, detail="E-posta zaten kayıtlı")
    hashed_password = get_password_hash(user.password)
    fake_users_db[user.email] = {"email": user.email, "hashed_password": hashed_password}
    return {"msg": "Kayıt başarılı"}

# --- Yeni eklenen login endpointi ---
@router.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = authenticate_user(form_data.username, form_data.password)
    if not user:
        raise HTTPException(status_code=400, detail="E-posta veya şifre hatalı")
    access_token = create_access_token(data={"sub": user["email"]})
    return {"access_token": access_token, "token_type": "bearer"}
