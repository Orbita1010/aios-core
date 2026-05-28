"""Webhook routes."""

import hashlib
import hmac
from fastapi import APIRouter, Request, Header, HTTPException, status

router = APIRouter(prefix="/api/v1/webhooks", tags=["webhooks"])
SECRET = b"webhooksecret"

@router.post("")
async def receive_webhook(request: Request, x_signature: str = Header(...)):
    payload = await request.body()
    signature = hmac.new(SECRET, payload, hashlib.sha256).hexdigest()
    
    if not hmac.compare_digest(signature, x_signature):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Invalid signature")
    
    # Process event...
    return {"status": "received"}
