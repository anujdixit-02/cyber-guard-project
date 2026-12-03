
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import sys
from pathlib import Path

# Project paths
BASE_DIR = Path(__file__).resolve().parent.parent
SRC_DIR = BASE_DIR / "src"
sys.path.append(str(SRC_DIR))

# Import ML functions
from predict import predict_attack, get_feature_schema

# Initialize FastAPI
app = FastAPI(
    title="CyberGuard API",
    description="ML-Based IoT Network Attack Detection",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://cyber-guard-n8sg.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request model
class NetworkTraffic(BaseModel):
    data: dict = Field(
        ...,
        description="Network traffic features required by the CyberGuard model."
    )

# Root endpoint
@app.get("/")
def root():
    return {
        "message": "CyberGuard API is running",
        "version": "1.0.0"
    }

# Feature schema endpoint
@app.get("/features")
def get_features():
    return get_feature_schema()

# Prediction endpoint
@app.post("/predict")
def predict(data: NetworkTraffic):
    try:
        result = predict_attack(data.data)

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(e)}"
        )

    return {
        "predicted_attack_type": result["attack_type"],
        "confidence": result["confidence"],
        "message": "Network traffic classified successfully"
    }
