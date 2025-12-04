# app/config.py
import os
from dotenv import load_dotenv

# .env dosyasını yükle
load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

# Test için: Konsola yazdır
print(f"OPENAI_API_KEY: {OPENAI_API_KEY}")
