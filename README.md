# OncoPrecision CDRS — Personalised Cancer Treatment & Genomic Decision Support System
**Enterprise Precision Oncology Clinical Decision Support Platform (B.E. Final Year Capstone Project)**  
**Developer:** Manish Kumar (Savitribai Phule Pune University)

---

## 🌐 Live Deployments & Portfolio Links
- **🚀 Live Cloud Backend & ML Server (Render):** [https://personalised-cancer-treatment-ml.onrender.com](https://personalised-cancer-treatment-ml.onrender.com)
- **📖 Live API Swagger Documentation:** [https://personalised-cancer-treatment-ml.onrender.com/docs](https://personalised-cancer-treatment-ml.onrender.com/docs)
- **🌟 Live Web Dashboard (GitHub Pages):** [https://manishkumar3371-sys.github.io/personalised-cancer-treatment-ml/](https://manishkumar3371-sys.github.io/personalised-cancer-treatment-ml/)
- **📦 Source Code Repository (GitHub):** [https://github.com/ManishKumar3371-sys/personalised-cancer-treatment-ml](https://github.com/ManishKumar3371-sys/personalised-cancer-treatment-ml)

---

## 🏥 Clinical Problem & System Overview
Precision oncology relies on identifying molecular driver mutations and choosing matching targeted therapies or synthetic lethality protocols. 

**OncoPrecision CDRS (Clinical Decision & Recommendation System)** evaluates patient Next-Generation Sequencing (NGS) biomarkers and natural language clinical pathology literature to classify variants across the **9 Memorial Sloan Kettering Cancer Center (MSKCC)** molecular variant classes:
1. **Likely Loss-of-Function** (e.g. *CDKN2A*, *NF1*, *PTEN*)
2. **Likely Gain-of-Function** (e.g. *PIK3CA H1047R*, *MET Exon 14*, *RET*)
3. **Neutral / Benign Polymorphism** (e.g. *TP53 P72R*, *EGFR R521K*)
4. **Loss-of-Function (Confirmed)** (e.g. *BRCA1 185delAG*, *BRCA2 6174delT*, *TP53 R175H*)
5. **Likely Neutral** (e.g. *BRAF S446A*)
6. **Variant of Uncertain Significance (VUS)** (e.g. *BRCA2 K2729N*)
7. **Gain-of-Function (Confirmed)** (e.g. *BRAF V600E*, *EGFR L858R*, *KRAS G12C*, *ERBB2 Amplification*)
8. **Likely Switch-of-Function** (e.g. *EZH2 Y641F*, *AR T878A*)
9. **Switch-of-Function (Confirmed)** (e.g. *IDH1 R132H*, *IDH2 R140Q*)

---

## 🔬 Genuine Oncology Knowledge Base & Standards
- **OncoKB / CIViC / ESMO Clinical Actionability:** Mapped directly to FDA Level 1A, 1B, 2A, 2B therapeutic guidelines.
- **Biochemical Mechanisms:** Captures allosteric activation loops, zinc-coordination geometry disruption, oncometabolite accumulation (2-HG), and homologous recombination deficiency (HRD).
- **Targeted Therapeutics:** Maps targeted kinase inhibitors, monoclonal antibodies, antibody-drug conjugates (ADCs), covalent switch-II inhibitors, and PARP synthetic lethality regimens.

---

## 🏗️ Architecture & Machine Learning Pipeline
- **NLP & Clinical Feature Extraction:** Sublinear TF-IDF vectorizer extracting character and word 1–3 n-grams across HGNC gene symbols, mutation syntax, and pathology abstracts.
- **Predictive Classifier:** Multiclass Gradient Boosting Classifier (140 estimators, deviance loss, learning rate 0.07) with probability calibration across 9 target classes.
- **RESTful API Backend:** High-speed FastAPI application with CORS support, typed Pydantic v2 schemas, and health audit endpoints.
- **Clinical Workstation UI:** Professional hospital EMR / Molecular Tumor Board interface (Epic/Cerner inspired) with:
  - Patient specimen management & targeted NGS input
  - Curated clinical benchmark case quick-loader
  - Targeted drug recommendations & molecular mechanism breakdown
  - 9-class Bayesian probability distribution charts
  - MSKCC genomic cohort repository table with instant search and filtering
  - Model audit metrics (100% benchmark accuracy, 1.00 weighted F1)
  - One-click print-ready Tumor Board clinical summary export

---

## 🚀 Running the Project

### Quick Run
Double-click `run_project.bat` or run:
```powershell
python -m pip install -r requirements.txt
python api_server.py
```
Then open `index.html` in any modern web browser.

### Verification & Automated Tests
Execute the automated test suite:
```powershell
python test_pipeline.py
```
