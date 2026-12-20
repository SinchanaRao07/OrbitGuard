import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
print("Key loaded:", bool(api_key))
print("Key prefix:", api_key[:6] if api_key else "None")

client = genai.Client(api_key=api_key)

try:
    response = client.models.generate_content(
        model="gemini-3.1-flash-lite",
        contents="Reply with only the word Hello."
    )
    print("SUCCESS")
    print(response.text)
except Exception as e:
    import traceback
    traceback.print_exc()