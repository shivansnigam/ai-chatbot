# utils/openai_client.py
import os
import asyncio
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    raise Exception("GROQ_API_KEY missing in .env")


client = Groq(api_key=GROQ_API_KEY)


MODEL = "groq/compound"


async def generate_reply(
    messages, model: str = MODEL, max_tokens: int = 512, temperature: float = 0.2
):
    """
    messages: list of {"role": "...", "content": "..."}
    Returns assistant text (string).
    """
    loop = asyncio.get_event_loop()

    def call_sync():

        payload_messages = [
            {"role": m["role"], "content": m["content"]} for m in messages
        ]

        return client.chat.completions.create(
            model=model,
            messages=payload_messages,
            max_tokens=max_tokens,
            temperature=temperature,
        )

    try:
        resp = await loop.run_in_executor(None, call_sync)
    except Exception as e:
        # bubble up with helpful message
        raise Exception(f"Groq API Error: {str(e)}")

    text = ""
    try:

        text = resp.choices[0].message.content.strip()
    except Exception:
        try:

            text = getattr(resp, "output_text", "") or ""
            text = text.strip()
        except Exception:
            text = ""

    return text
