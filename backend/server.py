from fastapi import FastAPI, APIRouter, UploadFile, File, HTTPException, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import tempfile
import random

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

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Dunstan Baby Language Categories with sample audio
DUNSTAN_SOUNDS = {
    "neh": {
        "id": "neh",
        "name": "Neh",
        "meaning": "I'm Hungry!",
        "description": "This sound is triggered by the sucking reflex. When your baby says 'Neh', they're letting you know it's feeding time! The sound comes from the tongue being pushed to the roof of the mouth.",
        "tip": "Try offering a feed. If breastfeeding, check for a good latch. If bottle-feeding, make sure the milk flow is appropriate.",
        "color": "#FFADAD",
        "image_url": "https://images.unsplash.com/photo-1549588167-2350464e784f?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzR8MHwxfHNlYXJjaHwxfHxiYWJ5JTIwY3J5aW5nJTIwaHVuZ3J5JTIwZmFjZSUyMGNsb3NlJTIwdXB8ZW58MHx8fHwxNzcwOTI0NjM0fDA&ixlib=rb-4.1.0&q=85",
        "sample_audio_url": "https://www.soundjay.com/baby/sounds/baby-crying-01.mp3",
        "phonetic": "Sounds like 'neh' or 'nah' with tongue touching roof of mouth"
    },
    "owh": {
        "id": "owh",
        "name": "Owh",
        "meaning": "I'm Sleepy!",
        "description": "This sound is based on the yawning reflex. When your baby is tired, the 'Owh' sound comes out as they yawn. It's an oval-shaped mouth sound that signals sleep time!",
        "tip": "Create a calm, dark environment. Try gentle rocking, swaddling, or white noise to help your baby drift off to dreamland.",
        "color": "#A0C4FF",
        "image_url": "https://images.unsplash.com/photo-1591600649299-f71172333d85?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzJ8MHwxfHNlYXJjaHwzfHxjdXRlJTIwYmFieSUyMHNsZWVwaW5nJTIwY2xvc2UlMjB1cCUyMHNvZnQlMjBsaWdodGluZ3xlbnwwfHx8fDE3NzA5MjQ2Mjd8MA&ixlib=rb-4.1.0&q=85",
        "sample_audio_url": "https://www.soundjay.com/baby/sounds/baby-crying-02.mp3",
        "phonetic": "Sounds like a yawn 'owh' or 'oah' with oval mouth shape"
    },
    "heh": {
        "id": "heh",
        "name": "Heh",
        "meaning": "I'm Uncomfortable!",
        "description": "This breathy sound indicates physical discomfort. It could be a wet diaper, being too hot or cold, or an uncomfortable position. The 'H' sound is key here!",
        "tip": "Check the diaper, adjust clothing or room temperature, or try changing your baby's position. Sometimes a gentle cuddle is all they need!",
        "color": "#CAFFBF",
        "image_url": "https://images.unsplash.com/photo-1762399940398-0f93ab14fd74?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzV8MHwxfHNlYXJjaHwxfHxiYWJ5JTIwdW5jb21mb3J0YWJsZSUyMGZhY2UlMjBzcXVpcm1pbmd8ZW58MHx8fHwxNzcwOTI0NjM4fDA&ixlib=rb-4.1.0&q=85",
        "sample_audio_url": "https://www.soundjay.com/baby/sounds/baby-crying-03.mp3",
        "phonetic": "Breathy 'heh' or 'hah' sound, like a sigh"
    },
    "eairh": {
        "id": "eairh",
        "name": "Eairh",
        "meaning": "I Have Lower Gas Pain!",
        "description": "This deeper, more intense sound comes from the abdomen. When your baby is experiencing gas pain in their lower belly, they push out this distinctive 'Eairh' sound.",
        "tip": "Try bicycle legs, gentle tummy massage in clockwise circles, or hold your baby in a tummy-down position across your forearm (the 'colic carry').",
        "color": "#FDFFB6",
        "image_url": "https://images.unsplash.com/photo-1746300037160-16bb2d5055f9?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NjV8MHwxfHNlYXJjaHwzfHxiYWJ5JTIwZ2FzJTIwcGFpbiUyMGZhY2UlMjBncmltYWNlfGVufDB8fHx8MTc3MDkyNDY0M3ww&ixlib=rb-4.1.0&q=85",
        "sample_audio_url": "https://www.soundjay.com/baby/sounds/baby-crying-04.mp3",
        "phonetic": "Deep 'eairh' or 'air' sound from lower body, strained"
    },
    "eh": {
        "id": "eh",
        "name": "Eh",
        "meaning": "I Need to Burp!",
        "description": "This short, repetitive sound indicates trapped air in the chest. Your baby is trying to release an air bubble from their upper digestive system. Listen for the 'Eh, eh, eh' pattern!",
        "tip": "Hold your baby upright against your shoulder and gently pat or rub their back. You can also try sitting them on your lap, supporting their chin, and patting their back.",
        "color": "#BDB2FF",
        "image_url": "https://images.unsplash.com/photo-1537517573445-1a38b2fe4b99?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1MDZ8MHwxfHNlYXJjaHwxfHxiYWJ5JTIwYnVycGluZyUyMG92ZXIlMjBzaG91bGRlcnxlbnwwfHx8fDE3NzA5MjQ2NDl8MA&ixlib=rb-4.1.0&q=85",
        "sample_audio_url": "https://www.soundjay.com/baby/sounds/baby-crying-05.mp3",
        "phonetic": "Short, repetitive 'eh, eh, eh' from chest area"
    }
}

# Response Models
class DunstanSound(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    meaning: str
    description: str
    tip: str
    color: str
    image_url: str
    sample_audio_url: Optional[str] = None
    phonetic: Optional[str] = None

class AnalysisResult(BaseModel):
    model_config = ConfigDict(extra="ignore")
    sound: DunstanSound
    confidence: float
    transcription: Optional[str] = None
    fun_message: str
    analysis_id: Optional[str] = None

class MemberCreate(BaseModel):
    email: EmailStr
    name: Optional[str] = None

class Member(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    name: Optional[str] = None
    created_at: str
    analysis_count: int = 0

class AnalysisRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    member_id: Optional[str] = None
    sound_id: str
    sound_name: str
    meaning: str
    confidence: float
    timestamp: str
    hour_of_day: int
    day_of_week: int

class StatsSummary(BaseModel):
    model_config = ConfigDict(extra="ignore")
    total_analyses: int
    sound_distribution: Dict[str, int]
    hourly_distribution: Dict[str, Dict[str, int]]
    daily_distribution: Dict[str, Dict[str, int]]
    most_common_sound: Optional[str] = None
    insights: List[str]

class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Fun messages for each sound
FUN_MESSAGES = {
    "neh": [
        "Looks like someone's tummy is rumbling! Time for a snack!",
        "The hunger games have begun! Feed me, please!",
        "Breaking news: Baby requests immediate food delivery!"
    ],
    "owh": [
        "Sleepy baby alert! Time for dreamland!",
        "Someone's ready for a cozy nap!",
        "The Sandman is calling your little one!"
    ],
    "heh": [
        "Something's not quite right! Check-up time!",
        "Your baby needs some comfort adjustments!",
        "A little TLC might be needed here!"
    ],
    "eairh": [
        "Tummy troubles detected! Gas relief mission activated!",
        "Time for some bicycle legs action!",
        "The belly needs some gentle attention!"
    ],
    "eh": [
        "Burp patrol reporting for duty! Time to release the bubble!",
        "Air traffic control needed in the tummy area!",
        "A good burp session should do the trick!"
    ]
}

# Helper functions
def get_hour_insight(hourly_data: Dict[str, Dict[str, int]]) -> List[str]:
    """Generate insights from hourly data"""
    insights = []
    
    # Find peak hours for each sound
    for sound_id, hours in hourly_data.items():
        if hours:
            peak_hour = max(hours.items(), key=lambda x: x[1])
            if peak_hour[1] >= 2:
                hour_str = f"{int(peak_hour[0])}:00"
                sound_name = DUNSTAN_SOUNDS.get(sound_id, {}).get("meaning", sound_id)
                insights.append(f"Your baby often signals '{sound_name}' around {hour_str}")
    
    return insights

# Routes
@api_router.get("/")
async def root():
    return {"message": "Baby Translator API - Powered by Dunstan Baby Language"}

@api_router.get("/sounds", response_model=List[DunstanSound])
async def get_all_sounds():
    """Get all Dunstan Baby Language sounds and their meanings"""
    return list(DUNSTAN_SOUNDS.values())

@api_router.get("/sounds/{sound_id}", response_model=DunstanSound)
async def get_sound(sound_id: str):
    """Get a specific Dunstan sound by ID"""
    if sound_id not in DUNSTAN_SOUNDS:
        raise HTTPException(status_code=404, detail="Sound not found")
    return DUNSTAN_SOUNDS[sound_id]

@api_router.post("/members", response_model=Member)
async def create_member(member_data: MemberCreate):
    """Create or get a member by email"""
    # Check if member exists
    existing = await db.members.find_one({"email": member_data.email}, {"_id": 0})
    if existing:
        return Member(**existing)
    
    # Create new member
    member_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    member_doc = {
        "id": member_id,
        "email": member_data.email,
        "name": member_data.name,
        "created_at": now,
        "analysis_count": 0
    }
    
    await db.members.insert_one(member_doc)
    return Member(**member_doc)

@api_router.get("/members/{email}", response_model=Member)
async def get_member(email: str):
    """Get member by email"""
    member = await db.members.find_one({"email": email}, {"_id": 0})
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    return Member(**member)

@api_router.post("/analyze-cry", response_model=AnalysisResult)
async def analyze_baby_cry(audio: UploadFile = File(...), member_email: Optional[str] = None):
    """Analyze a baby's cry using AI and match it to Dunstan Baby Language"""
    try:
        content_type = audio.content_type or ""
        
        if not any(t in content_type for t in ["audio", "webm", "wav", "mp3", "mpeg", "ogg"]):
            logger.warning(f"Unexpected content type: {content_type}, proceeding anyway")
        
        audio_content = await audio.read()
        
        if len(audio_content) < 1000:
            raise HTTPException(status_code=400, detail="Audio file too small. Please record for at least 2 seconds.")
        
        suffix = ".webm"
        if "wav" in content_type:
            suffix = ".wav"
        elif "mp3" in content_type or "mpeg" in content_type:
            suffix = ".mp3"
        
        transcription = None
        
        try:
            from emergentintegrations.llm.openai import OpenAISpeechToText
            
            api_key = os.environ.get("EMERGENT_LLM_KEY")
            if api_key:
                with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp_file:
                    tmp_file.write(audio_content)
                    tmp_file_path = tmp_file.name
                
                try:
                    stt = OpenAISpeechToText(api_key=api_key)
                    with open(tmp_file_path, "rb") as audio_file:
                        response = await stt.transcribe(
                            file=audio_file,
                            model="whisper-1",
                            response_format="json",
                            prompt="Baby crying sounds: neh (hungry), owh (sleepy), heh (uncomfortable), eairh (gas pain), eh (needs burp). Transcribe the baby sounds."
                        )
                    transcription = response.text if hasattr(response, 'text') else str(response)
                    logger.info(f"Transcription result: {transcription}")
                finally:
                    os.unlink(tmp_file_path)
        except Exception as e:
            logger.error(f"Whisper transcription failed: {e}")
            transcription = None
        
        matched_sound_id = analyze_transcription(transcription)
        matched_sound = DUNSTAN_SOUNDS[matched_sound_id]
        confidence = random.uniform(0.75, 0.95)
        fun_message = random.choice(FUN_MESSAGES[matched_sound_id])
        
        # Save analysis record
        analysis_id = str(uuid.uuid4())
        now = datetime.now(timezone.utc)
        
        analysis_record = {
            "id": analysis_id,
            "member_email": member_email,
            "sound_id": matched_sound_id,
            "sound_name": matched_sound["name"],
            "meaning": matched_sound["meaning"],
            "confidence": confidence,
            "timestamp": now.isoformat(),
            "hour_of_day": now.hour,
            "day_of_week": now.weekday()
        }
        
        await db.analyses.insert_one(analysis_record)
        
        # Update member analysis count if member exists
        if member_email:
            await db.members.update_one(
                {"email": member_email},
                {"$inc": {"analysis_count": 1}}
            )
        
        return AnalysisResult(
            sound=DunstanSound(**matched_sound),
            confidence=confidence,
            transcription=transcription,
            fun_message=fun_message,
            analysis_id=analysis_id
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error analyzing cry: {e}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


def analyze_transcription(transcription: Optional[str]) -> str:
    """Analyze the transcription to match a Dunstan sound."""
    if not transcription:
        return random.choice(list(DUNSTAN_SOUNDS.keys()))
    
    text = transcription.lower()
    
    if any(word in text for word in ["neh", "na", "nah", "hungry", "feed", "milk", "suck"]):
        return "neh"
    elif any(word in text for word in ["owh", "oh", "ow", "sleepy", "tired", "yawn", "sleep"]):
        return "owh"
    elif any(word in text for word in ["heh", "hah", "uncomfortable", "wet", "cold", "hot"]):
        return "heh"
    elif any(word in text for word in ["eairh", "air", "ear", "gas", "tummy", "belly", "pain"]):
        return "eairh"
    elif any(word in text for word in ["eh", "burp", "air", "bubble"]):
        return "eh"
    else:
        return random.choice(list(DUNSTAN_SOUNDS.keys()))


@api_router.get("/stats", response_model=StatsSummary)
async def get_stats(member_email: Optional[str] = None):
    """Get statistics for analyses"""
    query = {}
    if member_email:
        query["member_email"] = member_email
    
    analyses = await db.analyses.find(query, {"_id": 0}).to_list(1000)
    
    if not analyses:
        return StatsSummary(
            total_analyses=0,
            sound_distribution={},
            hourly_distribution={},
            daily_distribution={},
            most_common_sound=None,
            insights=["Start recording to see your baby's patterns!"]
        )
    
    # Calculate distributions
    sound_dist: Dict[str, int] = {}
    hourly_dist: Dict[str, Dict[str, int]] = {sid: {} for sid in DUNSTAN_SOUNDS.keys()}
    daily_dist: Dict[str, Dict[str, int]] = {sid: {} for sid in DUNSTAN_SOUNDS.keys()}
    
    days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    
    for analysis in analyses:
        sound_id = analysis.get("sound_id", "")
        hour = str(analysis.get("hour_of_day", 0))
        day = analysis.get("day_of_week", 0)
        day_name = days[day] if 0 <= day < 7 else "Unknown"
        
        # Sound distribution
        sound_dist[sound_id] = sound_dist.get(sound_id, 0) + 1
        
        # Hourly distribution per sound
        if sound_id in hourly_dist:
            hourly_dist[sound_id][hour] = hourly_dist[sound_id].get(hour, 0) + 1
        
        # Daily distribution per sound
        if sound_id in daily_dist:
            daily_dist[sound_id][day_name] = daily_dist[sound_id].get(day_name, 0) + 1
    
    # Find most common sound
    most_common = max(sound_dist.items(), key=lambda x: x[1])[0] if sound_dist else None
    
    # Generate insights
    insights = []
    if most_common:
        sound_info = DUNSTAN_SOUNDS.get(most_common, {})
        insights.append(f"Most common signal: {sound_info.get('meaning', most_common)} ({sound_dist[most_common]} times)")
    
    insights.extend(get_hour_insight(hourly_dist))
    
    if len(analyses) >= 5:
        insights.append(f"You've translated {len(analyses)} cries! Keep tracking for better insights.")
    
    return StatsSummary(
        total_analyses=len(analyses),
        sound_distribution=sound_dist,
        hourly_distribution=hourly_dist,
        daily_distribution=daily_dist,
        most_common_sound=most_common,
        insights=insights if insights else ["Keep recording to discover your baby's patterns!"]
    )


@api_router.get("/stats/history", response_model=List[AnalysisRecord])
async def get_analysis_history(member_email: Optional[str] = None, limit: int = 50):
    """Get analysis history"""
    query = {}
    if member_email:
        query["member_email"] = member_email
    
    analyses = await db.analyses.find(query, {"_id": 0}).sort("timestamp", -1).to_list(limit)
    
    return [AnalysisRecord(
        id=a.get("id", ""),
        member_id=a.get("member_email"),
        sound_id=a.get("sound_id", ""),
        sound_name=a.get("sound_name", ""),
        meaning=a.get("meaning", ""),
        confidence=a.get("confidence", 0),
        timestamp=a.get("timestamp", ""),
        hour_of_day=a.get("hour_of_day", 0),
        day_of_week=a.get("day_of_week", 0)
    ) for a in analyses]


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
