import json
import urllib.request
import urllib.error
from app.core.config import settings

class AIService:
    @staticmethod
    def get_client_response(prompt: str, system_prompt: str = None, history: list = None) -> str:
        """
        Sends a query to local Ollama chat API.
        
        Args:
            prompt (str): The current user prompt/question.
            system_prompt (str, optional): Custom instructions for the tutor.
            history (list, optional): List of conversation messages containing role & content.
            
        Returns:
            str: Generated explanation text.
        """
        url = f"{settings.OLLAMA_API_BASE}/api/chat"
        
        # Build messages payload
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
            
        if history:
            for msg in history:
                messages.append({
                    "role": msg.get("role", "user"),
                    "content": msg.get("content", "")
                })
                
        messages.append({"role": "user", "content": prompt})
        
        payload = {
            "model": settings.OLLAMA_MODEL,
            "messages": messages,
            "stream": False
        }
        
        headers = {
            "Content-Type": "application/json"
        }
        
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode('utf-8'),
            headers=headers,
            method="POST"
        )
        
        try:
            # Set timeout to 180 seconds for slow CPU execution on laptops
            with urllib.request.urlopen(req, timeout=180) as response:
                res_data = response.read().decode('utf-8')
                res_json = json.loads(res_data)
                return res_json.get("message", {}).get("content", "No explanation generated.")
        except urllib.error.URLError as e:
            # Check if it was a connection refusal
            raise RuntimeError(
                f"Failed to connect to local AI model at {settings.OLLAMA_API_BASE}. "
                f"Please verify Ollama is running locally and has the '{settings.OLLAMA_MODEL}' model downloaded. "
                f"(Command to download and start: 'ollama run {settings.OLLAMA_MODEL}')."
            ) from e
        except Exception as e:
            raise RuntimeError(f"An unexpected error occurred while communicating with Qwen: {e}") from e
