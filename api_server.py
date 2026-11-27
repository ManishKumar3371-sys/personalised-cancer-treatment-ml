"""
Enterprise Precision Oncology Decision Support System API & Web Server
Serves both the clinical machine learning REST API and the live web frontend
on a single unified live server (http://127.0.0.1:8000).
"""

import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from ml_engine import engine
from clinical_data import GENUINE_GENOMIC_RECORDS, CLASS_ONTOLOGY

app = FastAPI(
    title="Precision Oncology Decision Support System (PODSS)",
    description="Clinical Decision Support Platform for Molecular Tumor Boards & Personalized Cancer Genomic Therapies",
    version="2.5.0"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class GenomicEvaluationRequest(BaseModel):
    gene: str = Field(..., example="BRAF")
    variation: str = Field(..., example="V600E")
    tumor_type: Optional[str] = Field("", example="Cutaneous Melanoma")
    clinical_text: Optional[str] = Field("", example="Metastatic progression post-chemotherapy.")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Serve Web Dashboard directly at root URL
@app.get("/", response_class=FileResponse)
def serve_dashboard():
    index_path = os.path.join(BASE_DIR, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {"status": "Online", "service": "OncoPrecision ML Engine"}

@app.get("/api/status")
def system_status():
    return {
        "system": "OncoPrecision Clinical Decision Support Architecture",
        "status": "Operational",
        "version": "2.5.0",
        "guidelines": "MSKCC Precision Oncology / OncoKB / CIViC / ESMO",
        "model_performance": engine.training_metrics
    }

@app.get("/api/cohorts")
def get_clinical_cohorts():
    return {
        "total_records": len(GENUINE_GENOMIC_RECORDS),
        "cohorts": GENUINE_GENOMIC_RECORDS
    }

@app.get("/api/ontology")
def get_class_ontology():
    return {"ontology": CLASS_ONTOLOGY}

@app.post("/api/evaluate")
def evaluate_variant(req: GenomicEvaluationRequest):
    if not req.gene.strip():
        raise HTTPException(status_code=400, detail="Gene symbol is mandatory (e.g., BRAF, EGFR, BRCA1).")
    if not req.variation.strip():
        raise HTTPException(status_code=400, detail="Variant notation is mandatory (e.g., V600E, L858R).")

    try:
        report = engine.evaluate_variant(
            gene=req.gene,
            variation=req.variation,
            clinical_text=req.clinical_text or "",
            tumor_type=req.tumor_type or ""
        )
        return report
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Diagnostic pipeline evaluation failed: {str(e)}")

@app.post("/api/predict")
def predict_treatment(req: GenomicEvaluationRequest):
    return evaluate_variant(req)

# Mount static files so style.css and app.js load seamlessly from http://127.0.0.1:8000
app.mount("/", StaticFiles(directory=BASE_DIR, html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    print("\n" + "="*60)
    print(" 🏥 ONCOPRECISION CDRS LIVE SERVER")
    print(" Live App:      http://127.0.0.1:8000")
    print(" API Docs:      http://127.0.0.1:8000/docs")
    print(" Network Host:  http://0.0.0.0:8000")
    print("="*60 + "\n")
    uvicorn.run("api_server:app", host="0.0.0.0", port=8000, reload=True)
