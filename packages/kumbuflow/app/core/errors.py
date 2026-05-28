"""Global API error handling."""

import logging
from uuid import uuid4

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

logger = logging.getLogger("kumbuflow.api")


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(Exception)
    async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        request_id = str(uuid4())
        logger.exception(
            "Unhandled error request_id=%s path=%s method=%s",
            request_id,
            request.url.path,
            request.method,
        )
        return JSONResponse(
            status_code=500,
            content={
                "detail": "Erro interno do servidor.",
                "request_id": request_id,
            },
        )
