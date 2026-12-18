# MED-02 Predictive pathogen escape, host-entry and in-body tropism simulator

### Predictive Pathogen Escape, Host-Entry & In-Body Tropism Simulator

An AI-powered bioinformatics platform designed to analyse pathogen mutations, estimate potential immune escape and viability risks, map host tissue tropism, and simulate pathogen spread across multiple organ compartments.

> **Hackathon:** HackKumbh 2026
> **Problem Statement:** MED-02
> **Domain:** Healthcare / Bioinformatics / Artificial Intelligence

---

## 1. Overview

Pathogens continuously evolve through mutations. Certain mutations may help them evade immune responses, maintain biological viability, or alter their ability to interact with host tissues.

The **Pathogen Intelligence Simulator** aims to provide an integrated computational platform that analyses pathogen sequences and estimates:

- Potential immune escape and antimicrobial resistance risks.
- Mutation viability and risk scores.
- Host receptor compatibility and organ tropism.
- Pathogen load dynamics across multiple organ compartments.
- Conserved pathogen regions that may represent potential vulnerabilities.

The platform combines protein language model embeddings, machine learning, bioinformatics, host receptor expression data, and mathematical simulation.

---

## 2. Problem Statement

**MED-02: Predictive pathogen escape, host-entry and in-body tropism simulator.**

The objective is to develop a computational system capable of evaluating unseen pathogen mutations and estimating their potential biological implications.

The system should:

1. Analyse pathogen FASTA sequences.
2. Identify and rank mutations according to potential escape or resistance risk.
3. Estimate mutation viability.
4. Map potential host tissue and organ tropism.
5. Simulate pathogen load across multiple organ compartments using coupled differential equations.
6. Identify conserved regions with potentially lower escape risk.
7. Evaluate predictions using temporal holdout datasets.

---

## 3. Key Features

### Mutation Intelligence

- FASTA sequence processing.
- Mutation identification.
- Protein embedding generation using ESM2.
- Mutation escape-risk estimation.
- Viability scoring.
- Ranked mutation analysis.

### Organ Tropism Mapping

- Host receptor expression analysis.
- Tissue compatibility mapping.
- Organ-level tropism scoring.
- Visual representation of predicted tissue associations.

### In-Body Simulation

- Multi-compartment mathematical modelling.
- Pathogen load estimation over time.
- Coupled ODE-based simulation.
- Interactive simulation parameters.
- Dynamic response to changes in model parameters.

### Vulnerability Explorer

- Conserved region identification.
- Low-escape candidate site exploration.
- Protein structure visualization.
- Evidence-based vulnerability summaries.

### Model Evaluation

- Temporal holdout evaluation.
- AUROC measurement.
- Recall measurement.
- Comparison against a random mutation baseline.
- Evaluation report generation.

---

## 4. Technology Stack

| Layer                 | Technologies               |
| --------------------- | -------------------------- |
| Frontend              | React.js, Vite, JavaScript |
| Styling               | Tailwind CSS               |
| Routing               | React Router               |
| API Integration       | Axios                      |
| Charts                | Recharts                   |
| Icons                 | Lucide React               |
| Protein Visualization | 3Dmol.js                   |
| Backend               | Python, FastAPI            |
| Bioinformatics        | Biopython                  |
| Machine Learning      | PyTorch, Scikit-learn      |
| Protein Embeddings    | ESM2                       |
| Numerical Simulation  | SciPy, NumPy               |
| Data Processing       | Pandas                     |
| API Documentation     | FastAPI Swagger UI         |

---

## 5. System Architecture

```text
                 USER
                   |
                   v
          REACT FRONTEND
                   |
                   v
             FASTAPI
              BACKEND
                   |
          FASTA PROCESSING
                   |
                   v
          BIOINFORMATICS
             PIPELINE
                   |
                   v
          ESM2 EMBEDDINGS
                   |
                   v
          ML PREDICTION
                   |
          +--------+---------+
          |        |         |
          v        v         v
       Mutation  Organ     Conserved
       Analysis  Tropism   Vulnerability
          |        |         |
          |        v         |
          |    ODE Simulation|
          |        |         |
          +--------+---------+
                   |
                   v
            API RESPONSE
                   |
                   v
          REACT DASHBOARD
```

---

## 6. Project Structure

```text
pathogen-intelligence-simulator/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       │   ├── common/
│       │   ├── dashboard/
│       │   ├── sequence/
│       │   ├── mutations/
│       │   ├── tropism/
│       │   ├── simulator/
│       │   └── vulnerabilities/
│       │
│       ├── pages/
│       ├── services/
│       ├── hooks/
│       ├── utils/
│       ├── layouts/
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── core/
│   │   └── utils/
│   │
│   ├── ml_engine/
│   │   ├── preprocessing/
│   │   ├── embeddings/
│   │   ├── prediction/
│   │   ├── tropism/
│   │   ├── simulation/
│   │   ├── vulnerabilities/
│   │   └── evaluation/
│   │
│   ├── data/
│   ├── models/
│   ├── reports/
│   ├── tests/
│   └── requirements.txt
│
├── docs/
│   ├── API_CONTRACT.md
│   ├── MODEL_WORKFLOW.md
│   └── DEMO_FLOW.md
│
├── README.md
└── .gitignore
```

---

## 7. Application Modules

| Module                 | Description                                         |
| ---------------------- | --------------------------------------------------- |
| Dashboard              | Overall analysis summary and risk overview          |
| Sequence Analysis      | FASTA upload and sequence processing                |
| Mutation Intelligence  | Ranked mutation risk and viability scores           |
| Organ Tropism          | Host receptor and organ compatibility visualization |
| In-Body Simulator      | Interactive multi-organ pathogen load simulation    |
| Vulnerability Explorer | Conserved region and protein structure exploration  |
| Evaluation Report      | Model performance and validation metrics            |

---

## 8. Installation and Setup

### Prerequisites

- Node.js and npm
- Python 3.10+
- Git
- VS Code (recommended)

### Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend development server:

```text
http://localhost:5173
```

### Backend Setup

```bash
cd backend

python -m venv venv
```

Activate virtual environment.

Windows:

```powershell
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start FastAPI:

```bash
uvicorn app.main:app --reload
```

Backend:

```text
http://localhost:8000
```

API documentation:

```text
http://localhost:8000/docs
```

---

## 9. Planned API Endpoints

| Endpoint                             | Method | Purpose                                |
| ------------------------------------ | ------ | -------------------------------------- |
| `/api/analyze`                       | POST   | Submit FASTA for analysis              |
| `/api/analysis/{id}`                 | GET    | Retrieve analysis status and results   |
| `/api/analysis/{id}/mutations`       | GET    | Retrieve mutation rankings             |
| `/api/analysis/{id}/tropism`         | GET    | Retrieve organ tropism results         |
| `/api/simulate`                      | POST   | Run in-body simulation                 |
| `/api/analysis/{id}/vulnerabilities` | GET    | Retrieve conserved vulnerability sites |
| `/api/analysis/{id}/metrics`         | GET    | Retrieve model evaluation metrics      |

*These are the intended API contracts; implementation and response schemas are subject to integration.*

---

## 10. Data Sources

Potentially approved data sources for the project include:

- [EVEscape Open Datasets](https://github.com)
- [Nextstrain](https://nextstrain.org/)
- [Bloom Lab](https://jbloomlab.org/)
- [NCBI](https://www.ncbi.nlm.nih.gov/)
- [BV-BRC](https://www.bv-brc.org/)
- [Human Protein Atlas](https://www.proteinatlas.org/)
- [GTEx Portal](https://gtexportal.org/)

Protein embeddings will be generated using pretrained ESM2 models.

**Data integrity:** Training and calibration must respect the temporal cutoff. Post-cutoff data must not leak into model training or evaluation.

##
