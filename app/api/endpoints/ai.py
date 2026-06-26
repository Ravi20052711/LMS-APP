from fastapi import APIRouter, Depends, HTTPException, status
from typing import Any, List, Optional
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.api import deps
from app.models import models
from app.services.ai_service import AIService

router = APIRouter()

class ChatMessage(BaseModel):
    role: str # "user", "assistant", or "system"
    content: str

class AIChatRequest(BaseModel):
    message: str
    history: Optional[List[ChatMessage]] = None
    lesson_id: Optional[int] = None

class AIChatResponse(BaseModel):
    response: str
    model_used: str

@router.post("/chat", response_model=AIChatResponse)
def ask_ai_assistant(
    *,
    db: Session = Depends(deps.get_db),
    payload: AIChatRequest,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Send user doubt to the offline local Qwen model.
    Includes context about the current lesson if lesson_id is provided.
    """
    system_prompt = (
        "You are an expert AI tutor in a Learning Management System (LMS). "
        "Your job is to help students understand courses, lessons, and clarify their doubts. "
        "Keep your explanations clear, structured, encouraging, and easy to follow. "
        "Answer the student's doubt directly, referencing any provided lesson details when relevant. "
        "Since this is an offline LMS, focus on offline resources where possible."
    )
    
    # Fetch lesson context if lesson_id is provided
    lesson_context_str = ""
    if payload.lesson_id:
        lesson = db.query(models.Lesson).filter(models.Lesson.id == payload.lesson_id).first()
        if lesson:
            lesson_context_str = (
                f"\n\n[CONTEXT: Student is currently studying the following lesson]\n"
                f"Lesson Title: {lesson.title}\n"
                f"Content Type: {lesson.content_type}\n"
                f"Lesson Body Content:\n---\n{lesson.body[:2000]}\n---\n"
            )
            
    full_prompt = payload.message
    if lesson_context_str:
        full_prompt = f"{payload.message}{lesson_context_str}"
        
    # Convert Pydantic ChatMessages to dicts for our AI service
    history_dicts = []
    if payload.history:
        # Limit history to last 10 messages to keep request context manageable
        for msg in payload.history[-10:]:
            history_dicts.append({"role": msg.role, "content": msg.content})
            
    try:
        from app.core.config import settings
        ai_response = AIService.get_client_response(
            prompt=full_prompt,
            system_prompt=system_prompt,
            history=history_dicts
        )
        return AIChatResponse(response=ai_response, model_used=settings.OLLAMA_MODEL)
    except RuntimeError as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred: {str(e)}"
        )
