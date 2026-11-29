# 🧺 ClothTracer
### Smart Digital Hostel Laundry Management System

**Making Campus Laundry Smarter, Simpler and More Reliable.**

ClothTracer is a web-based hostel laundry management platform designed to digitize and simplify the traditional campus laundry process. It provides students and laundry staff with a centralized system to manage laundry submissions, track status, maintain digital records and identify misplaced clothes using AI-powered image matching.

The platform combines digital laundry slips, image-based records, cloud storage and an AI-assisted identification system to make laundry management more organized, transparent and efficient.

---

## 🌐 Project at a Glance

| Attribute | Details |
|---|---|
| Project Name | ClothTracer |
| Category | Web-Based Management System |
| Domain | Software Engineering |
| Group | 3C5A |
| Frontend | React.js + Vite |
| Backend | Node.js + Express.js |
| Database | MySQL |
| Authentication | Firebase Authentication |
| Image Storage | Cloudinary |
| AI Technology | CLIP (Contrastive Language–Image Pre-training) |
| AI Service | Python + FastAPI |
| Deployment | Railway |
| Repository | [GitHub Repository](https://github.com/taashvi2109/UCS503P-202627-Cloth-Tracer) |

**Live Application:** [Open ClothTracer](https://splendid-enchantment-production-816de9ba.up.railway.app)

---

## 🎯 Problem Statement

Traditional hostel laundry management often relies on manual slips, physical records and informal communication between students and laundry staff.

This creates several problems:

- Difficulty tracking submitted clothes and their current status.
- Risk of clothes getting misplaced or mixed up.
- Lack of proper digital records for submitted laundry.
- Difficulty identifying unidentified or unclaimed clothes.
- Time-consuming complaint handling and verification.
- Limited transparency in the laundry management process.

ClothTracer addresses these challenges by introducing a centralized digital platform with image-based identification and organized laundry tracking.

---

## 💡 Proposed Solution

ClothTracer provides a unified platform that connects students and laundry staff through a digital laundry management workflow.

The system offers:

- Digital laundry submission and slip generation.
- Image uploads for maintaining visual records of clothes.
- Laundry history and status tracking.
- Dedicated staff-side laundry management.
- AI-powered identification of unidentified clothes.
- Top-5 candidate matching for misplaced garments.
- Claim confirmation by potential owners.
- Digital complaint records and collection management.

The objective is to reduce manual effort, improve accountability and make the overall laundry experience more reliable.

---

## ✨ Key Features

### 👨‍🎓 Student Portal

- Secure Google sign-in through Firebase Authentication.
- Submit laundry through a digital submission process.
- Upload photographs of individual clothes.
- Receive digital laundry slips.
- View previous laundry submissions and their status.
- Track laundry history.
- Report misplaced or missing clothes.
- Receive relevant notifications regarding laundry updates.
- Confirm successful collection through the **Received Properly** option.

### 🧺 Laundry Staff Portal

- Manage incoming laundry submissions.
- View student laundry records and uploaded images.
- Access digital laundry slips.
- Manage laundry processing and status updates.
- Upload unidentified clothes for AI-assisted identification.
- Review AI-generated matching candidates.
- Manage collection and complaint-related records.

### 🤖 AI-Powered Cloth Identification

One of ClothTracer's major features is its AI-assisted identification system.

When a piece of clothing becomes unidentified or misplaced:

1. Laundry staff uploads an image of the unidentified cloth.
2. The AI service processes the image.
3. CLIP generates image embeddings.
4. The uploaded image is compared against available reference clothing images.
5. Similarity scores are calculated.
6. The system returns the top 5 matching candidates.
7. Potential owners can confirm whether the clothing belongs to them.

The AI matching functionality is designed for administrative use, helping staff identify misplaced clothes more efficiently.

---

## 🔄 How ClothTracer Works

The platform follows a structured workflow from laundry submission to final collection.

### Laundry Management Workflow

```mermaid
flowchart TD
    A([Student Login]) --> B[Submit Laundry]
    B --> C[Upload Clothing Images]
    C --> D[Generate Digital Laundry Slip]
    D --> E[Staff Receives Laundry]
    E --> F[Laundry Processing]
    F --> G[Update Laundry Status]
    G --> H[Student Views History and Status]
    H --> I[Collect Laundry]
    I --> J[Received Properly]
    J --> K[Delete Associated Cloudinary Images]
    K --> L[Retain SQL Laundry History]
    L --> M([Process Completed])
```

### AI Identification Workflow

```mermaid
flowchart TD
    A([Unidentified Cloth]) --> B[Staff Uploads Image]
    B --> C[AI Matching Service]
    C --> D[CLIP Image Embedding]
    D --> E[Compare with Reference Images]
    E --> F[Calculate Similarity Scores]
    F --> G[Rank Matching Results]
    G --> H[Return Top 5 Candidates]
    H --> I{Owner Verification}
    I -->|Claim| J[Confirm Ownership]
    I -->|Not Mine| K[Reject Candidate]
    K --> L[Review Other Candidates]
    J --> M([Identification Completed])
```

---

## 🧠 AI Architecture and Image Matching

ClothTracer integrates a Python-based AI matching service using the CLIP model.

**Model:** `openai/clip-vit-base-patch32`

CLIP is a multimodal model capable of representing images and text in a shared embedding space. ClothTracer uses its image representation capabilities to compare clothing photographs.

### AI Matching Pipeline

| Stage | Description |
|---|---|
| Image Input | Unidentified clothing photograph |
| Preprocessing | Prepare image for model processing |
| Embedding Generation | Generate image features using CLIP |
| Reference Comparison | Compare against stored clothing references |
| Similarity Calculation | Measure image similarity |
| Ranking | Rank candidates based on similarity |
| Output | Return top 5 potential matches |

### AI Service Components

The AI implementation is maintained in `frontend/ai-matching/`.

| File / Folder | Responsibility |
|---|---|
| `ai_matching.py` | AI matching service |
| `generate_embeddings.py` | Generate clothing image embeddings |
| `match_clothes.py` | Clothing image matching |
| `requirements.txt` | Python dependencies |
| `reference_clothes/` | Reference clothing images |
| `unknown_clothes/` | Unidentified clothing images |

---

## 🏗️ System Architecture

ClothTracer follows a client-server architecture with separate application components for frontend, backend, database, cloud storage and AI-assisted image matching.

### High-Level Architecture

```mermaid
flowchart TB
    U[Student / Laundry Staff]

    subgraph FRONTEND["Frontend Layer"]
        R[React.js + Vite]
        F[Firebase Authentication]
    end

    subgraph BACKEND["Backend Layer"]
        N[Node.js + Express.js]
    end

    subgraph SERVICES["Supporting Services"]
        DB[(MySQL Database)]
        C[Cloudinary Image Storage]
        AI[Python AI Matching Service]
        CLIP[CLIP Model]
    end

    U --> R
    R <--> F
    R <-->|REST API| N
    N <--> DB
    N <--> C
    N -->|AI Matching Request| AI
    AI --> CLIP
    CLIP --> AI
    AI -->|Top 5 Matches| N
    N --> R
```

### Component Responsibilities

- **Frontend:** Provides student and staff interfaces.
- **Firebase:** Handles Google authentication.
- **Backend:** Manages application requests and business logic.
- **MySQL:** Stores structured laundry and application records.
- **Cloudinary:** Stores uploaded clothing photographs.
- **AI Service:** Processes unidentified clothing images and performs similarity matching.
- **CLIP:** Generates image representations used for matching.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Frontend Language | JavaScript |
| Backend Runtime | Node.js |
| Backend Framework | Express.js |
| Database | MySQL |
| Authentication | Firebase Authentication |
| Cloud Image Storage | Cloudinary |
| AI Programming Language | Python |
| AI Framework | FastAPI |
| AI Model | OpenAI CLIP |
| Model Library | Hugging Face Transformers |
| Deployment | Railway |
| Version Control | Git & GitHub |

---

## 📂 Project Structure

The repository contains two main areas: application source code and academic project documentation.

### Application Source Code — `main` Branch

```text
UCS503P-202627-Cloth-Tracer/
│
├── frontend/
│   │
│   ├── ai-matching/
│   │   ├── reference_clothes/
│   │   ├── unknown_clothes/
│   │   ├── ai_matching.py
│   │   ├── generate_embeddings.py
│   │   ├── match_clothes.py
│   │   └── requirements.txt
│   │
│   ├── public/
│   ├── src/
│   ├── .gitignore
│   ├── README.md
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── laundry-backend/
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── .gitignore
└── start-all.bat
```

### Academic Documentation — `master` Branch

The documentation branch maintains the course-related project resources and deliverables.

```text
UCS503P-202627-Cloth-Tracer/
│
├── .github/
│   └── workflows/
│
├── assets/
├── code/
├── docs/
├── journals/
├── project-proposal/
├── project-report-final/
├── project-report-prototype-stage/
│
├── LICENSE
├── Makefile
├── mkdocs.yml
├── pyproject.toml
└── README.md
```

**Note:** The application source code is maintained in the `main` branch, whereas the academic documentation and course deliverables are maintained in the `master` branch. The two structures should not be interpreted as one combined directory.

---

## 🚀 Installation and Setup Guide

Follow these steps to run the application locally.

### Prerequisites

Install the following before starting:

- Node.js and npm
- Python 3.10 or later
- MySQL Server
- Git
- Firebase project credentials
- Cloudinary account credentials

### 1. Clone the Repository

```bash
git clone -b main https://github.com/taashvi2109/UCS503P-202627-Cloth-Tracer.git

cd UCS503P-202627-Cloth-Tracer
```

### 2. Install Frontend Dependencies

```bash
cd frontend

npm install
```

Configure the Firebase and backend connection settings using the environment variable names referenced in the frontend source code.

Start the development server:

```bash
npm run dev
```

### 3. Configure the Backend

Open another terminal:

```bash
cd UCS503P-202627-Cloth-Tracer/laundry-backend

npm install
```

Configure the MySQL database connection and Cloudinary credentials using the configuration expected by `server.js`.

Start the backend:

```bash
node server.js
```

### 4. Set Up the AI Matching Service

Open another terminal:

```bash
cd UCS503P-202627-Cloth-Tracer/frontend/ai-matching
```

Install the Python dependencies:

```bash
python -m venv venv
```

Activate the virtual environment.

**Windows:**

```bash
venv\Scripts\activate
```

**Linux / macOS:**

```bash
source venv/bin/activate
```

Install the required packages:

```bash
pip install -r requirements.txt
```

Configure the AI service connection and model dependencies according to the Python service configuration.

Start the AI service using the application's configured entry point.

### 5. Run the Application

The repository also contains a Windows startup script:

```text
start-all.bat
```

It is provided as a convenient project-level startup option. Ensure the required dependencies and environment configuration are available before using it.

**Important:** Keep database credentials, Firebase configuration secrets and Cloudinary API credentials private. Do not commit secret environment files to GitHub.

---

## ☁️ Deployment

ClothTracer is deployed using Railway.

The deployment setup connects the frontend, backend and AI matching functionality through their configured service URLs.

### Deployment Components

| Component | Platform |
|---|---|
| Frontend | Railway |
| Backend | Railway |
| AI Matching Integration | Railway API connection |
| Image Storage | Cloudinary |
| Database | MySQL |

The frontend communicates with the backend through configured API endpoints. The backend connects to the database and image storage services, while AI matching requests are routed to the configured AI service.

**Live Application:** [ClothTracer – Open Application](https://splendid-enchantment-production-816de9ba.up.railway.app)

**Source Code:** [GitHub Repository](https://github.com/taashvi2109/UCS503P-202627-Cloth-Tracer)

---

## 🧪 Testing and Verification

The application can be verified through the following functional areas:

| Module | Verification |
|---|---|
| Authentication | Student and staff login |
| Laundry Submission | Submit laundry and upload photographs |
| Digital Records | Generate and view laundry slips |
| Laundry History | Retrieve previous submissions |
| Status Tracking | Verify laundry status updates |
| AI Matching | Upload unidentified clothing images |
| Candidate Matching | Retrieve top 5 matching candidates |
| Ownership Verification | Claim / Not Mine response |
| Image Management | Verify Cloudinary image cleanup after collection |
| Database | Verify persistence of laundry history |

---

## 🔐 Data Management and Security

ClothTracer uses separate services to manage authentication, structured records and uploaded images.

- Firebase Authentication supports secure sign-in.
- MySQL maintains structured application records.
- Cloudinary manages clothing image storage.
- Backend APIs handle application operations.
- AI-assisted identification is restricted to the administrative workflow.
- Laundry history is retained even after associated clothing images are deleted following successful collection.
- Sensitive credentials should be stored securely and never exposed in public source code.

---

## 🔮 Future Scope

The following enhancements can further improve ClothTracer:

- Real-time notifications for laundry status changes.
- Improved AI matching accuracy through larger reference datasets.
- Advanced image similarity and ranking techniques.
- Detailed laundry analytics and reporting.
- Automated complaint resolution workflows.
- Improved mobile responsiveness.
- Enhanced staff-side management and reporting.
- Additional deployment and performance optimizations.

---

## 📚 Project Documentation

The repository also contains academic documentation and project deliverables.

| Resource | Link |
|---|---|
| Source Code | [GitHub – Main Branch](https://github.com/taashvi2109/UCS503P-202627-Cloth-Tracer/tree/main) |
| Project Proposal | [Project Proposal](https://github.com/taashvi2109/UCS503P-202627-Cloth-Tracer/tree/master/project-proposal) |
| Prototype Report | [Prototype Stage Report](https://github.com/taashvi2109/UCS503P-202627-Cloth-Tracer/tree/master/project-report-prototype-stage) |
| Final Project Report | [Final Report](https://github.com/taashvi2109/UCS503P-202627-Cloth-Tracer/tree/master/project-report-final) |
| Documentation | [Documentation Folder](https://github.com/taashvi2109/UCS503P-202627-Cloth-Tracer/tree/master/docs) |

---

## 👥 Team

**Group: 3C5A**

| Roll Number | Name |
|---|---|
| 1024030675 | Minkal Goyal |
| 1024030681 | Taashvi Aggarwal |
| 1024030689 | Anshika Bansal |

**Institution:** Thapar Institute of Engineering and Technology

**Course:** UCS503P – Software Engineering
---

## 📄 License

This project is developed as part of the Software Engineering course project at Thapar Institute of Engineering and Technology.

Refer to the repository's `LICENSE` file for licensing details.

---

<p align="center">

**ClothTracer — Bringing Intelligence and Transparency to Campus Laundry Management.**

*Designed to make every piece of clothing easier to track, manage and identify.*

</p>
