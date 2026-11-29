<div align="center">

# 🧬 OncoPrecision CDRS
### Personalised Cancer Treatment Using Machine Learning on Genetic Data

**An Enterprise Precision Oncology Clinical Decision Support System (CDRS) for Molecular Tumor Boards**  
*B.E. Computer Engineering Final Year Capstone Project — Savitribai Phule Pune University*

[![Live Render App](https://img.shields.io/badge/Live%20App-Render%20Cloud-46E3B7?style=for-the-badge&logo=render&logoColor=black)](https://personalised-cancer-treatment-ml.onrender.com)
[![GitHub Pages](https://img.shields.io/badge/Live%20UI-GitHub%20Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white)](https://manishkumar3371-sys.github.io/personalised-cancer-treatment-ml/)
[![Swagger Docs](https://img.shields.io/badge/API%20Docs-Swagger%20UI-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)](https://personalised-cancer-treatment-ml.onrender.com/docs)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-1.4+-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)](https://scikit-learn.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](./LICENSE)

</div>

---

## 📑 Table of Contents
- [Live Deployments](#-live-deployments)
- [Clinical Problem & Solution](#-clinical-problem--solution)
- [System Architecture](#-system-architecture)
- [9 MSKCC Molecular Variant Classes](#-9-mskcc-molecular-variant-classes)
- [Key Features](#-key-features)
- [Machine Learning & NLP Pipeline](#-machine-learning--nlp-pipeline)
- [REST API Reference](#-rest-api-reference)
- [Project Structure](#-project-structure)
- [Installation & Local Setup](#-installation--local-setup)
- [Automated Testing](#-automated-testing)
- [Sample Clinical Report](#-sample-clinical-report)
- [Author & Contact](#-author--contact)

---

## 🌐 Live Deployments

| Platform | Purpose | URL |
| :--- | :--- | :--- |
| **Render Cloud** | Full-Stack FastAPI ML Engine + Dashboard | [personalised-cancer-treatment-ml.onrender.com](https://personalised-cancer-treatment-ml.onrender.com) |
| **Swagger UI** | Interactive OpenAPI Documentation | [personalised-cancer-treatment-ml.onrender.com/docs](https://personalised-cancer-treatment-ml.onrender.com/docs) |
| **GitHub Pages** | Mobile-Responsive Clinical Frontend | [manishkumar3371-sys.github.io/personalised-cancer-treatment-ml](https://manishkumar3371-sys.github.io/personalised-cancer-treatment-ml/) |
| **GitHub Repo** | Source Code & CI/CD | [github.com/ManishKumar3371-sys/personalised-cancer-treatment-ml](https://github.com/ManishKumar3371-sys/personalised-cancer-treatment-ml) |

---

## 🏥 Clinical Problem & Solution

In modern precision oncology, Next-Generation Sequencing (NGS) panels detect hundreds of somatic and germline genetic alterations per patient. Oncologists and Molecular Tumor Boards must interpret raw variant calls alongside clinical pathology abstracts to determine whether a mutation is an **actionable oncogenic driver**, a **tumor suppressor loss**, a **neomorphic switch**, or a **benign polymorphism**.

**OncoPrecision CDRS** automates this clinical workflow by combining:
1. **Natural Language Processing (NLP)** over pathology literature and HGNC gene/variant syntax.
2. **Multiclass Gradient Boosted Decision Trees** trained on curated **MSKCC**, **OncoKB**, and **CIViC** clinical benchmarks.
3. **Actionable Therapeutic Mapping** linking predictions directly to **FDA Level 1A/1B/2A/2B** targeted therapies, mechanisms of action, and printable Tumor Board reports.

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    A["NGS Input / VCF Upload<br/>(Gene, Variant, Pathology Notes)"] --> B["Clinical Workstation UI<br/>(HTML5, CSS3, Vanilla JS)"]
    B -->|POST /api/evaluate| C["FastAPI Backend Server<br/>(Pydantic v2 Validation)"]
    C --> D["Sublinear TF-IDF Vectorizer<br/>(1-3 N-Grams, 4000 Features)"]
    D --> E["Gradient Boosting Classifier<br/>(140 Estimators, 9 Classes)"]
    E --> F["MSKCC / OncoKB Ontology<br/>(FDA Drugs & Mechanisms)"]
    F --> G["Tumor Board Evaluation<br/>(Likelihood Chart + PDF/TXT Report)"]
```

---

## 🧬 9 MSKCC Molecular Variant Classes

| Class ID | Classification | Biological Category | Representative Variants | Recommended Targeted Therapies |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Likely Loss-of-Function** | Tumor Suppressor Inactivation | `CDKN2A`, `NF1`, `PTEN`, `BAP1` | Selumetinib, Palbociclib, Capivasertib |
| **2** | **Likely Gain-of-Function** | Oncogene Activation | `PIK3CA H1047R`, `MET Exon 14`, `RET Fusion` | Alpelisib, Tepotinib, Selpercatinib |
| **3** | **Neutral / Benign Polymorphism** | Non-Pathogenic Variation | `TP53 P72R`, `EGFR R521K`, `BRCA1 S1613G` | Standard Histology-Guided Care |
| **4** | **Loss-of-Function (Confirmed)** | Definitive Tumor Suppressor Loss | `BRCA1 185delAG`, `BRCA2 6174delT`, `TP53 R175H` | Olaparib, Talazoparib, Carboplatin |
| **5** | **Likely Neutral** | Innocuous Somatic Variation | `BRAF S446A`, `ALK G1269A (WT)` | Standard Systemic Regimen |
| **6** | **Variant of Uncertain Significance (VUS)** | Ambiguous / Inconclusive | `BRCA2 K2729N`, `EGFR A289V` | Molecular Tumor Board / Clinical Trials |
| **7** | **Gain-of-Function (Confirmed)** | Confirmed Driver Oncogene | `BRAF V600E`, `EGFR L858R`, `KRAS G12C`, `ERBB2` | Dabrafenib + Trametinib, Osimertinib, Sotorasib |
| **8** | **Likely Switch-of-Function** | Neomorphic Alteration | `EZH2 Y641F`, `AR T878A` | Tazemetostat, Darolutamide |
| **9** | **Switch-of-Function (Confirmed)** | Oncometabolite Driver | `IDH1 R132H`, `IDH2 R140Q` | Ivosidenib, Vorasidenib, Enasidenib |

---

## ✨ Key Features

- **🏥 Hospital-Grade Clinical UI:** Clean Epic/Cerner-inspired Molecular Tumor Board workstation with live patient MRN banner, NGS panel status, and print-ready CSS (`@media print`).
- **📱 Full Mobile & Tablet Responsiveness:** Swipeable clinical preset chips, adaptive grid layouts, and sticky navigation tabs for smartphones and tablets.
- **📁 Client-Side VCF & Pathology Parser:** Upload `.vcf`, `.txt`, `.tsv`, `.csv`, or `.json` NGS files to auto-extract HGNC gene symbols, mutation syntax, and clinical context.
- **📊 Bayesian Likelihood Distribution:** Visualizes calibrated probabilities across the top predicted MSKCC classes.
- **📚 Searchable Cohort Library:** Interactive repository of 28 curated MSKCC/OncoKB genomic benchmarks with one-click case loading.
- **📄 Clinical Report Export:** One-click export of formatted Tumor Board reports (`TumorBoard_Report_<GENE>_<VARIANT>.txt`) and sample PDF output.

---

## 🤖 Machine Learning & NLP Pipeline

- **Feature Engineering (`ml_engine.py`):**
  - `TfidfVectorizer` with `ngram_range=(1, 3)`, `max_features=4000`, `sublinear_tf=True`, and custom token pattern preserving mutation notation (`*`, `-`, `_`).
  - Combines structured gene/variant tokens (`GENE_<symbol>`, `VAR_<mutation>`) with disease context, biochemical mechanism, and pathology abstracts.
- **Classifier:**
  - `GradientBoostingClassifier` (`n_estimators=140`, `learning_rate=0.07`, `max_depth=4`, `subsample=0.85`, `random_state=42`).
  - Reconciles exact curated MSKCC/OncoKB matches while generalizing to unseen variants via NLP similarity.
- **Benchmark Metrics (`clinical_data.py`):**
  - **28** curated clinical genomic records spanning all **9** MSKCC classes.
  - **100.0%** benchmark training accuracy and **1.00** weighted F1-score across **3,298** extracted n-gram features.

---

## 🔌 REST API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Serves the live Clinical Decision Support Web Dashboard |
| `GET` | `/api/status` | Returns system health, guidelines, and ML training metrics |
| `GET` | `/api/cohorts` | Returns all 28 curated MSKCC/OncoKB genomic records |
| `GET` | `/api/ontology` | Returns definitions for all 9 MSKCC molecular classes |
| `POST` | `/api/evaluate` | Evaluates a genomic variant and returns class, drugs, and probabilities |
| `POST` | `/api/predict` | Legacy alias for `/api/evaluate` |

### Example Request (`POST /api/evaluate`)
```json
{
  "gene": "BRCA1",
  "variation": "185delAG",
  "tumor_type": "Ovarian / Breast Carcinoma",
  "clinical_text": "Truncating mutation in RING-finger region disabling homologous recombination DNA double-strand repair."
}
```

### Example Response (Truncated)
```json
{
  "biomarker": {
    "gene": "BRCA1",
    "variation": "185delAG",
    "tumor_type": "Hereditary Breast & Ovarian Cancer Syndrome (HBOC)"
  },
  "classification": {
    "class_id": 4,
    "title": "Loss-of-Function (Confirmed)",
    "category": "Definitive Tumor Suppressor Inactivation",
    "confidence_score": 96.5
  },
  "precision_therapeutics": {
    "evidence_level": "Level 1A",
    "fda_approved_drugs": ["Olaparib", "Talazoparib", "Rucaparib", "Platinum-based Chemotherapy (Carboplatin)"]
  }
}
```

---

## 📂 Project Structure

```text
personalised-cancer-treatment-ml/
├── .github/
│   └── workflows/
│       └── ci.yml                              # GitHub Actions CI test pipeline
├── api_server.py                               # FastAPI REST backend & static file server
├── ml_engine.py                                # TF-IDF + Gradient Boosting ML pipeline
├── clinical_data.py                            # 28 curated MSKCC/OncoKB/CIViC genomic records
├── test_pipeline.py                            # Automated unit & integration test suite
├── index.html                                  # Mobile-responsive clinical workstation UI
├── style.css                                   # Hospital EMR styling & print stylesheet
├── app.js                                      # Frontend logic, VCF parser, report exporter
├── Dockerfile                                  # Production Docker image definition
├── docker-compose.yml                          # Container orchestration configuration
├── requirements.txt                            # Python dependencies
├── run_project.bat                             # Windows one-click launcher
├── BRCA1_185delAG_Tumor_Board_Report.pdf       # Sample clinical PDF evaluation report
├── TumorBoard_Report_BRCA1_185delAG.txt        # Sample clinical text report
├── LICENSE                                     # MIT License
└── README.md                                   # Project documentation
```

---

## 🚀 Installation & Local Setup

### Option 1: One-Click Windows Launcher
Double-click `run_project.bat` to install dependencies and launch the FastAPI server and browser dashboard automatically.

### Option 2: Manual Terminal Setup
```bash
# 1. Clone the repository
git clone https://github.com/ManishKumar3371-sys/personalised-cancer-treatment-ml.git
cd personalised-cancer-treatment-ml

# 2. Install Python dependencies
pip install -r requirements.txt

# 3. Start the unified FastAPI + Web server
python api_server.py
```
Open **[http://127.0.0.1:8000](http://127.0.0.1:8000)** in your browser (or `http://127.0.0.1:8000/docs` for Swagger API docs).

### Option 3: Docker
```bash
docker compose up --build
```

---

## 🧪 Automated Testing

Run the automated test suite verifying training metrics and predictions for `BRAF V600E`, `BRCA1 185delAG`, and `IDH1 R132H`:
```bash
python test_pipeline.py
```

---

## 📄 Sample Clinical Report

A sample Molecular Tumor Board PDF report generated by the system for `BRCA1 185delAG` is included in the repository:
- [BRCA1_185delAG_Tumor_Board_Report.pdf](./BRCA1_185delAG_Tumor_Board_Report.pdf)
- [TumorBoard_Report_BRCA1_185delAG.txt](./TumorBoard_Report_BRCA1_185delAG.txt)

---

## ⚠️ Clinical Disclaimer

> This software is developed for **academic research, educational demonstration, and clinical decision-support prototyping**. It is not an FDA-cleared diagnostic medical device and should not replace certified molecular pathology review or clinical judgment.

---

## 👨‍💻 Author & Contact

**Manish Kumar**  
*B.E. Computer Engineering — Savitribai Phule Pune University (SPPU)*  
- **GitHub:** [@ManishKumar3371-sys](https://github.com/ManishKumar3371-sys)
- **Email:** kumarmanish99186161@gmail.com
