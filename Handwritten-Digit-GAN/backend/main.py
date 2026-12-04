
from io import BytesIO

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field
from torchvision.utils import save_image

from model_loader import generate_images, DEVICE


app = FastAPI(
    title="Handwritten Digit GAN API",
    description="Pretrained MNIST DCGAN image generation service",
    version="1.0.0"
)

# Allow the Next.js development server to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class GenerateRequest(BaseModel):
    count: int = Field(default=16, ge=1, le=64)


@app.get("/")
def home():
    return {
        "message": "Handwritten Digit GAN API is running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "model": "pretrained MNIST DCGAN",
        "device": str(DEVICE)
    }


@app.post("/api/generate")
def generate(request: GenerateRequest):

    try:
        images = generate_images(request.count)

        image_buffer = BytesIO()

        save_image(
            images,
            image_buffer,
            nrow=min(8, request.count),
            normalize=True,
            value_range=(-1, 1),
            format="PNG",
        )

        image_buffer.seek(0)

        return Response(
            content=image_buffer.getvalue(),
            media_type="image/png",
            headers={
                "Content-Disposition":
                    'inline; filename="generated_digits.png"'
            }
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Image generation failed: {str(error)}"
        )
