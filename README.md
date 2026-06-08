# 🛡️ Aegis Ledger: Real-Time Financial Fraud Detection & Analytics Platform

A comprehensive end-to-end full-stack machine learning application designed to simulate a financial fraud analytics platform. The system combines a deep learning anomaly detection engine with a live transaction processing pipeline to identify potentially fraudulent financial transactions in real time.

---

## 🚀 Key Features

### 📂 Batch Ingestion Pipeline

* Supports client-side CSV parsing for transaction datasets.
* Streams transaction batches sequentially to the backend processing pipeline.
* Handles large datasets without blocking the user interface.

### 🧠 Deep Learning Core

* Utilizes a Deep Autoencoder model for anomaly detection.
* Learns normal transaction behavior patterns from historical data.
* Detects suspicious transactions using reconstruction error metrics.

### 📊 Live Telemetry & Analytics

* Displays real-time operational metrics including:

  * Total Transactions Processed
  * Fraudulent Transactions Detected
  * Total Fraud Amount Identified
* Dashboard updates dynamically during processing.

### 📈 Interactive Visualizations

* Real-time reconstruction error monitoring.
* Fraud distribution analysis across merchant categories.
* Responsive charts powered by live transaction data.

### 🧪 Manual Diagnostic Simulator

* Allows users to create custom transaction scenarios.
* Enables manual testing of the fraud detection model.
* Provides a sandbox environment for experimentation and analysis.

---

## 🛠️ Tech Stack

### Frontend

* React.js
* Tailwind CSS
* Axios
* Recharts
* Lucide React

### Backend

* Python
* FastAPI
* Uvicorn

### Machine Learning

* TensorFlow
* Scikit-Learn
* NumPy
* Joblib

---

## 🏗️ System Architecture & Logic

The system transforms raw transaction attributes into machine-learning-ready feature vectors before processing them through the anomaly detection model.

### 1. Ingest

The platform accepts transaction datasets through CSV uploads or manually entered transaction details.

### 2. Transform

Transaction attributes are preprocessed and converted into numerical feature representations suitable for machine learning.

### 3. Evaluate

A Deep Autoencoder analyzes each transaction by attempting to reconstruct its original feature representation.

* Normal transactions produce low reconstruction error.
* Anomalous transactions produce higher reconstruction error.
* Transactions exceeding the predefined threshold are flagged as potential fraud.

### 4. Visualize

Detected anomalies are immediately reflected within the dashboard, updating operational metrics and visual analytics in real time.

---

## 🔧 Installation & Setup

### Prerequisites

* Node.js (v16 or higher)
* Python (v3.8 or higher)

### 1. Backend Installation

```bash
cd backend

pip install -r requirements.txt

uvicorn main:app --reload
```

### 2. Frontend Installation

```bash
cd frontend

npm install

npm run dev
```

---

## 📂 Project Structure

```text
FRAUD-DETECTION-SYSTEM/
│
├── backend/
│   ├── data/
│   ├── anomaly_detector.ipynb
│   ├── fix_model.py
│   └── main.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   ├── index.html
│   └── vite.config.js
│
├── requirements.txt
├── transactions_dataset.csv
├── .gitignore
└── README.md
```
