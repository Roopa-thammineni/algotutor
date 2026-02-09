
import os
import json
from typing import List, Optional, Dict
from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
import google.generativeai as genai

app = FastAPI(title="AlgoTutor Pro API")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
genai.configure(api_key=os.getenv("API_KEY"))

# Mock Database
users_db: Dict[str, dict] = {} # email -> user_data

# Data Models
class UserSignup(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class AnalysisRequest(BaseModel):
    problem_description: str

class SpeechRequest(BaseModel):
    text: str

@app.post("/api/signup")
async def signup(user: UserSignup):
    if user.email in users_db:
        raise HTTPException(status_code=400, detail="User already exists")
    
    users_db[user.email] = {
        "username": user.username,
        "email": user.email,
        "password": user.password # In production, hash this!
    }
    return {"username": user.username, "email": user.email}

@app.post("/api/login")
async def login(user: UserLogin):
    stored_user = users_db.get(user.email)
    if not stored_user or stored_user["password"] != user.password:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    return {"username": stored_user["username"], "email": stored_user["email"]}

@app.post("/api/analyze")
async def analyze_problem(request: AnalysisRequest):
    try:
        model = genai.GenerativeModel('gemini-3-pro-preview')
        prompt = f"""Analyze and break down the following DSA problem for a visual learning platform.
        Problem: {request.problem_description}
        Return the response strictly as a JSON object matching the DSAResponse schema."""
        response = model.generate_content(prompt, generation_config={"response_mime_type": "application/json"})
        return json.loads(response.text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/speech")
async def generate_speech(request: SpeechRequest):
    try:
        model = genai.GenerativeModel('gemini-2.5-flash-preview-tts')
        prompt = f"Explain this step clearly and concisely as an expert tutor: {request.text}"
        response = model.generate_content(
            prompt,
            generation_config={
                "response_modalities": ["AUDIO"],
                "speech_config": {"voice_config": {"prebuilt_voice_config": {"voice_name": "Kore"}}}
            }
        )
        audio_part = next((part for part in response.candidates[0].content.parts if part.inline_data), None)
        return {"audio_base64": audio_part.inline_data.data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
