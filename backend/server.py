from fastapi import FastAPI, APIRouter, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import requests
import base64
import asyncio
from concurrent.futures import ThreadPoolExecutor
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# TikTok TTS Configuration
TIKTOK_SESSION_ID = os.environ.get('TIKTOK_SESSION_ID', 'ca3078d6644d3b09ec9806c310a799ab')

# List of TikTok API URLs to try (from Steve0929/tiktok-tts repo)
TIKTOK_API_URLS = [
    "https://api16-normal-c-useast1a.tiktokv.com/media/api/text/speech/invoke",
    "https://api16-normal-useast5.us.tiktokv.com/media/api/text/speech/invoke",
    "https://api16-core-c-useast1a.tiktokv.com/media/api/text/speech/invoke",
    "https://api16-core.tiktokv.com/media/api/text/speech/invoke",
    "https://api16-core-useast5.us.tiktokv.com/media/api/text/speech/invoke",
]

TIKTOK_API_BASE_URL = TIKTOK_API_URLS[0]  # Start with first URL

# Audio storage directory
AUDIO_DIR = ROOT_DIR / "audio_files"
AUDIO_DIR.mkdir(exist_ok=True)

# Vietnamese voices configuration - using actual TikTok voice IDs from Steve0929 repo
VIETNAMESE_VOICES = [
    {"id": "BV074_streaming", "name": "Nữ Tiếng Việt", "gender": "female", "region": "vietnam"},
    {"id": "BV075_streaming", "name": "Nam Tiếng Việt", "gender": "male", "region": "vietnam"},
]

# Thread pool for blocking operations
executor = ThreadPoolExecutor(max_workers=5)

# Define Models
class TTSRequest(BaseModel):
    text: str
    voice_id: str = "vi_001"
    speed: float = 1.0  # 0.5 to 2.0
    
class BatchTTSRequest(BaseModel):
    texts: List[str]
    voice_id: str = "vi_001"
    speed: float = 1.0

class AudioRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    text: str
    voice_id: str
    voice_name: str
    speed: float
    filename: str
    file_url: str
    duration: Optional[float] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BatchAudioResponse(BaseModel):
    batch_id: str
    audios: List[AudioRecord]
    total: int

def call_tiktok_tts_api(text: str, voice_id: str) -> bytes:
    """Call TikTok TTS API and return audio bytes - Based on Steve0929/tiktok-tts"""
    
    # Prepare text like the original package does
    # Replace special characters
    prepared_text = text.replace('+', 'plus')
    prepared_text = prepared_text.replace('&', 'and')
    prepared_text = prepared_text.replace(' ', '+')
    
    # Construct the URL with query parameters
    url = f"{TIKTOK_API_BASE_URL}?text_speaker={voice_id}&req_text={prepared_text}&speaker_map_type=0&aid=1233"
    
    headers = {
        "User-Agent": "com.zhiliaoapp.musically/2022600030 (Linux; U; Android 7.1.2; es_ES; SM-G988N; Build/NRD90M;tt-ok/3.12.13.1)",
        "Cookie": f"sessionid={TIKTOK_SESSION_ID}",
        "Accept-Encoding": "gzip,deflate,compress"
    }
    
    try:
        # POST request with NO body (null), just query params like the original
        response = requests.post(
            url,
            data=None,
            headers=headers,
            timeout=30
        )
        
        if response.status_code == 200:
            data = response.json()
            status_code = data.get('status_code', -1)
            
            # Handle status codes like the original package
            if status_code == 1:
                raise Exception("TikTok session id might be invalid or expired. Try getting a new one.")
            elif status_code == 2:
                raise Exception("The provided text is too long.")
            elif status_code == 4:
                raise Exception("Invalid speaker, please check the list of valid speaker values.")
            elif status_code == 5:
                raise Exception("No session id found.")
            elif status_code != 0:
                raise Exception(f"Unknown TikTok API error. status_code: {status_code}")
            
            # Get the base64 encoded audio
            if 'data' in data and 'v_str' in data['data']:
                audio_base64 = data['data']['v_str']
                return base64.b64decode(audio_base64)
            else:
                raise Exception("No audio data in response")
        else:
            raise Exception(f"TikTok API HTTP error: {response.status_code}")
    except requests.exceptions.RequestException as e:
        raise Exception(f"Failed to connect to TikTok API: {str(e)}")
    except Exception as e:
        raise Exception(f"Failed to generate TTS: {str(e)}")

def adjust_audio_speed(audio_bytes: bytes, speed: float) -> bytes:
    """Adjust audio speed using ffmpeg (simplified - just return original for now)"""
    # For MVP, we'll return original audio
    # In production, you'd use pydub or ffmpeg to adjust speed
    return audio_bytes

@api_router.get("/")
async def root():
    return {"message": "TikTok TTS API - Siêu Vip Pro"}

@api_router.get("/voices")
async def get_voices():
    """Get list of Vietnamese voices"""
    return {"voices": VIETNAMESE_VOICES}

@api_router.post("/tts", response_model=AudioRecord)
async def generate_tts(request: TTSRequest, background_tasks: BackgroundTasks):
    """Generate TTS audio from text"""
    try:
        # Call TikTok TTS API in thread pool
        loop = asyncio.get_event_loop()
        audio_bytes = await loop.run_in_executor(
            executor,
            call_tiktok_tts_api,
            request.text,
            request.voice_id
        )
        
        # Adjust speed if needed
        if request.speed != 1.0:
            audio_bytes = await loop.run_in_executor(
                executor,
                adjust_audio_speed,
                audio_bytes,
                request.speed
            )
        
        # Save audio file
        audio_id = str(uuid.uuid4())
        filename = f"{audio_id}.mp3"
        filepath = AUDIO_DIR / filename
        
        with open(filepath, 'wb') as f:
            f.write(audio_bytes)
        
        # Get voice name
        voice_name = next((v['name'] for v in VIETNAMESE_VOICES if v['id'] == request.voice_id), "Unknown")
        
        # Create audio record
        audio_record = AudioRecord(
            id=audio_id,
            text=request.text[:100],  # Store first 100 chars
            voice_id=request.voice_id,
            voice_name=voice_name,
            speed=request.speed,
            filename=filename,
            file_url=f"/api/audio/{filename}"
        )
        
        # Save to MongoDB
        doc = audio_record.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.audio_records.insert_one(doc)
        
        return audio_record
        
    except Exception as e:
        logging.error(f"TTS generation failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/tts/batch", response_model=BatchAudioResponse)
async def generate_batch_tts(request: BatchTTSRequest):
    """Generate multiple TTS audios from batch texts"""
    try:
        batch_id = str(uuid.uuid4())
        audios = []
        
        # Process each text
        for idx, text in enumerate(request.texts):
            try:
                # Call TikTok TTS API
                loop = asyncio.get_event_loop()
                audio_bytes = await loop.run_in_executor(
                    executor,
                    call_tiktok_tts_api,
                    text,
                    request.voice_id
                )
                
                # Save audio file
                audio_id = str(uuid.uuid4())
                filename = f"{batch_id}_{idx}_{audio_id}.mp3"
                filepath = AUDIO_DIR / filename
                
                with open(filepath, 'wb') as f:
                    f.write(audio_bytes)
                
                # Get voice name
                voice_name = next((v['name'] for v in VIETNAMESE_VOICES if v['id'] == request.voice_id), "Unknown")
                
                # Create audio record
                audio_record = AudioRecord(
                    id=audio_id,
                    text=text[:100],
                    voice_id=request.voice_id,
                    voice_name=voice_name,
                    speed=request.speed,
                    filename=filename,
                    file_url=f"/api/audio/{filename}"
                )
                
                # Save to MongoDB
                doc = audio_record.model_dump()
                doc['created_at'] = doc['created_at'].isoformat()
                doc['batch_id'] = batch_id
                await db.audio_records.insert_one(doc)
                
                audios.append(audio_record)
                
            except Exception as e:
                logging.error(f"Failed to generate audio for text {idx}: {str(e)}")
                continue
        
        return BatchAudioResponse(
            batch_id=batch_id,
            audios=audios,
            total=len(audios)
        )
        
    except Exception as e:
        logging.error(f"Batch TTS generation failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/audio/{filename}")
async def get_audio(filename: str):
    """Serve audio file"""
    filepath = AUDIO_DIR / filename
    if not filepath.exists():
        raise HTTPException(status_code=404, detail="Audio file not found")
    return FileResponse(filepath, media_type="audio/mpeg")

@api_router.get("/history", response_model=List[AudioRecord])
async def get_history(limit: int = 50):
    """Get audio generation history"""
    records = await db.audio_records.find(
        {}, 
        {"_id": 0}
    ).sort("created_at", -1).limit(limit).to_list(limit)
    
    # Convert ISO string timestamps back to datetime
    for record in records:
        if isinstance(record['created_at'], str):
            record['created_at'] = datetime.fromisoformat(record['created_at'])
    
    return records

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()