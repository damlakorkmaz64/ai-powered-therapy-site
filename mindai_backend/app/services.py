import openai
import json
import re
from config import OPENAI_API_KEY
from passlib.context import CryptContext

# OpenAI client
client = openai.AsyncOpenAI(api_key=OPENAI_API_KEY)

# Şifre hash ve doğrulama için passlib context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Basit bellek içi kullanıcı veritabanı (POC için)
fake_users_db = {}

# Şifre hash'leme fonksiyonu
def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

# Şifre doğrulama fonksiyonu
def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

# Kullanıcı doğrulama fonksiyonu
def authenticate_user(email: str, password: str):
    user = fake_users_db.get(email)
    if not user:
        return None
    if not verify_password(password, user["hashed_password"]):
        return None
    return user

# JWT token oluşturma için
from jose import jwt
from datetime import datetime, timedelta

SECRET_KEY = "your-secret-key"  # Bunu güçlü ve gizli yap, ortam değişkeni olarak kullan
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

def create_access_token(data: dict, expires_delta: timedelta = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta if expires_delta else timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


# --- Mevcut OpenAI fonksiyonları ---

async def analyze_entry(entry_data: dict) -> dict | None:
    text_escaped = json.dumps(entry_data['text'], ensure_ascii=False)

    prompt = f'''
Sen bir profesyonel duygu analiz ve psikolojik destek sistemisin. Kullanıcının günlük yazısını ve ek bilgilerini dikkatle incele ve aşağıdaki görevleri yap:

- Yazı: {text_escaped}
- Kullanıcının ruh hali (1-10 arası): {entry_data['mood']}
- Kullanıcının stres seviyesi (1-10 arası): {entry_data['stress']}

1. Yazının genel duygu tonunu belirt: "Olumlu", "Olumsuz" veya "Nötr".

2. Yazıda tespit ettiğin spesifik duyguları açık ve Türkçe olarak listele.

3. Yazıda geçen önemli duygu ifadelerini ve düşünceleri kısa ve öz şekilde açıkla.

4. Kullanıcının ruh hali ve stres seviyesi doğrultusunda, aşağıdaki kategorilerden en az 5 destekleyici öneri üret:
   - Meditasyon ve nefes egzersizleri
   - Olumlu düşünce teknikleri ve motivasyon
   - Fiziksel aktivite ve doğa yürüyüşü
   - Sosyal destek (arkadaşlarla iletişim, profesyonel yardım)
   - Günlük rutinde küçük değişiklik önerileri (müzik, hobiler, uyku düzeni)

5. Eğer kullanıcı çok olumsuz, umutsuz veya kendine zarar verme düşünceleri içeriyorsa, acil yardım alması için nazik ve empatik bir şekilde yönlendirici bir öneri ver.

6. Tüm çıktıyı sadece ve sadece aşağıdaki JSON formatında, başka hiçbir açıklama yapmadan ver:

{{
  "sentiment": "Olumlu, Olumsuz veya Nötr",
  "emotions": ["Üzüntü", "Endişe", "Huzur", "..."],
  "summary": "Kullanıcının duygu ve düşüncelerinin kısa özeti",
  "suggestions": [
    "Meditasyon yapmayı dene.",
    "Günde 10 dakika nefes egzersizi yap.",
    "Sevdiğin bir müziği dinleyerek kendini iyi hissetmeye çalış.",
    "Arkadaşlarınla kısa bir sohbet et, destek isteyebilirsin.",
    "Eğer kendini çok kötü hissediyorsan, lütfen bir uzmana danış."
  ]
}}
JSON formatı haricinde herhangi bir çıktı verme.
'''

    try:
        response = await client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "Türkçe olarak cevapla. Sadece JSON formatında çıktı ver."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=700,
        )

        raw_content = response.choices[0].message.content.strip()
        print("Raw API response:", raw_content)  # Debug amaçlı

        try:
            result = json.loads(raw_content)
            return result
        except json.JSONDecodeError:
            match = re.search(r'\{.*\}', raw_content, re.DOTALL)
            if match:
                json_str = match.group(0)
                result = json.loads(json_str)
                return result
            else:
                raise ValueError("Yanıtta JSON verisi bulunamadı veya bozuk.")
    except Exception as e:
        print(f"Bir hata oluştu: {e}")
        raise


async def mini_therapy_entry(entry_data: dict) -> dict:
    user_input = entry_data['user_input']

    prompt = f"""
Sen profesyonel bir bilişsel terapi destek asistanısın.

Kullanıcı şu anda olumsuz düşünceler yaşıyor. Lütfen kullanıcıyı empatik şekilde anla, ardından ona pozitif ve gerçekçi bir bakış açısı sun. Son olarak uygulanabilir 2-3 öneri ver.

Çıktını Türkçe olarak ve sadece düz metin halinde ver.

Kullanıcının düşüncesi: "{user_input}"
"""

    try:
        response = await client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "Sen destekleyici bir bilişsel terapi chatbotusun."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=500,
        )

        ai_text = response.choices[0].message.content.strip()
        return {"ai_response": ai_text}

    except Exception as e:
        print(f"Bir hata oluştu: {e}")
        raise

