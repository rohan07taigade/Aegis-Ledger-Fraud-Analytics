from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
import joblib
import tensorflow as tf
import os

# 1. Initialize the FastAPI App
app = FastAPI(title="Hybrid Fraud Detection API", description="Enterprise AI Security System")

# 1b. Enable CORS so the React frontend can call our API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2. Setup Paths to your saved AI models
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")

# 3. Load the Models into Memory on Startup
print("Booting up AI models...")
scaler = joblib.load(os.path.join(DATA_DIR, "scaler.joblib"))
iso_forest = joblib.load(os.path.join(DATA_DIR, "isolation_forest.joblib"))
autoencoder = tf.keras.models.load_model(os.path.join(DATA_DIR, "autoencoder_model.keras"))
print("All systems online!")

# 4. Define what the incoming data should look like
class TransactionRequest(BaseModel):
    # We expect a list of 15 numbers representing our 15 engineered features
    features: list[float] 

@app.get("/")
def read_root():
    return {"message": "Welcome to the Fraud Detection API! Go to http://127.0.0.1:8000/docs to test the AI models."}

# 5. Create the exact URL endpoint where data will be sent
@app.post("/predict")
async def predict_fraud(transaction: TransactionRequest):
    try:
        # A. Format the incoming numbers for the AI (1 row, 15 columns)
        input_data = np.array(transaction.features).reshape(1, -1)
        
        # B. Scale the numbers using the exact same scaler from Phase 1
        scaled_data = scaler.transform(input_data)
        
        # C. Fast Guard (Isolation Forest) Check
        # It returns -1 for anomaly, 1 for normal
        if_prediction = iso_forest.predict(scaled_data)[0]
        is_if_anomaly = bool(if_prediction == -1)
        
        # D. Deep Detective (Autoencoder) Check
        reconstruction = autoencoder.predict(scaled_data, verbose=0)
        mse = np.mean(np.square(scaled_data - reconstruction))
        
        # We set the alarm threshold to 0.10 based on our Jupyter charts
        THRESHOLD = 0.10
        is_ae_anomaly = bool(mse > THRESHOLD)
        
        # E. The Hybrid Decision Logic
        is_fraud = is_if_anomaly or is_ae_anomaly
        
        # F. Return the official report to the user
        return {
            "status": "success",
            "is_fraud": is_fraud,
            "autoencoder_mse_score": float(mse),
            "isolation_forest_flag": is_if_anomaly,
            "system_message": "🚨 FRAUD DETECTED 🚨" if is_fraud else "✅ Transaction Normal"
        }
        
    except Exception as e:
        # If the user sends bad data, don't crash—return a clean error
        raise HTTPException(status_code=400, detail=str(e))