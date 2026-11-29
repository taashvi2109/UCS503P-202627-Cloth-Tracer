# ClothTracer
### Smart Digital Hostel Laundry Management System

**ClothTracer** is a web-based hostel laundry management platform designed to simplify and digitize the traditional campus laundry process. It helps students track their laundry, maintain digital records, view previous laundry slips, and report misplaced clothes.

The platform combines a centralized laundry management system with AI-powered image matching to help laundry staff identify unidentified clothes and reconnect them with their rightful owners.

---

## Project Information

| Detail | Description |
|---|---|
| Project Name | ClothTracer |
| Project Type | Web-Based Application |
| Domain | Hostel Laundry Management |
| Course | UCS503P – Software Engineering |
| Institution | Thapar Institute of Engineering and Technology |
| Academic Year | 2026–27 |
| Group | 3C5A |
| Repository | [GitHub Repository](https://github.com/taashvi2109/UCS503P-202627-Cloth-Tracer) |

## Problem Statement

Traditional hostel laundry management often relies on handwritten slips, manual sorting, and informal communication between students and laundry staff.

This creates several problems:

- Students have limited visibility into their laundry status.
- Physical laundry slips can get misplaced or damaged.
- Clothes may get mixed up during bulk washing and sorting.
- Identifying unidentified or misplaced clothes is difficult.
- Students lack a centralized record of their previous laundry submissions.
- Complaints and collection-related information are difficult to manage systematically.

These challenges highlight the need for a centralized digital platform that improves transparency, accountability, and overall laundry management.

## Proposed Solution

ClothTracer provides a unified digital platform for students and laundry staff.

The system enables students to create and manage digital laundry records, upload clothing images, track laundry progress, and access their previous laundry history.

Laundry staff can manage laundry operations, upload unidentified clothing images, and use an AI-based matching mechanism to identify potential owners.

The platform aims to reduce manual effort, improve record management, and make the campus laundry experience more organized and reliable.

---

## Key Features

### 1. Student Module

- Student registration and login.
- Secure Google authentication.
- Submit laundry details digitally.
- Upload clothing images for identification.
- Generate and maintain digital laundry slips.
- View current laundry records and status.
- Access previous laundry submission history.
- Report misplaced or incorrectly returned clothes.
- Receive relevant laundry-related updates.
- Confirm successful collection through the Received Properly option.

### 2. Laundry Staff Module

- Access the laundry management interface.
- View and manage student laundry records.
- Monitor submitted laundry details.
- Upload images of unidentified or misplaced clothes.
- Initiate AI-based cloth matching.
- View the top five potential student matches.
- Review candidate information and matching results.
- Manage the identification and collection process.

### 3. AI-Based Cloth Identification

ClothTracer integrates an AI-powered image matching system using **OpenAI CLIP (Contrastive Language–Image Pre-training)**.

The matching system helps laundry staff identify unidentified clothes by comparing the uploaded clothing image with the clothing images already stored in the system.

**Matching workflow:**

1. Laundry staff uploads an image of an unidentified cloth.
2. The image is processed by the Python FastAPI AI service.
3. CLIP generates image representations for comparison.
4. The system compares the unidentified image against stored student clothing images.
5. Similarity scores are calculated.
6. The top five potential matches are displayed to the laundry staff.
7. Relevant students can be notified and asked to confirm whether the displayed clothing belongs to them.

**Important:** AI-based matching is designed as a staff-side identification assistance feature. The system presents potential matches rather than automatically declaring ownership.

### 4. Digital Laundry History

- Maintain a digital record of laundry submissions.
- Access previously generated laundry slips.
- View historical laundry information.
- Keep database records available even after successful collection.

When a student selects **Received Properly**, the associated laundry images are removed from Cloudinary while the corresponding SQL records are retained for historical reference.

### 5. Image Management

- Cloudinary-based image storage.
- Secure image upload and retrieval.
- Organized storage of laundry images.
- Image cleanup after successful collection.

---

## Laundry Management Workflow

ClothTracer digitizes the traditional hostel laundry process.

### Overall Workflow

```mermaid
flowchart TD
    A[Student Login] --> B[Submit Laundry Details]
    B --> C[Upload Clothing Images]
    C --> D[Generate Digital Laundry Slip]
    D --> E[Laundry Staff Receives Laundry]
    E --> F[Sorting and Washing]
    F --> G[Drying and Processing]
    G --> H[Laundry Ready for Collection]
    H --> I[Student Collects Laundry]
    I --> J[Received Properly]
    J --> K[Image Cleanup]
    K --> L[Historical Record Retained]
```

### AI-Based Identification Workflow

```mermaid
flowchart TD
    A[Staff Uploads Unidentified Cloth Image]
    A --> B[Python FastAPI Service]
    B --> C[CLIP Image Processing]
    C --> D[Compare with Stored Clothing Images]
    D --> E[Calculate Similarity Scores]
    E --> F[Display Top 5 Matches]
    F --> G[Notify Potential Students]
    G --> H{Ownership Confirmation}
    H -->|Claim| I[Identification Confirmed]
    H -->|Not Mine| J[Reject Candidate]
```

---

## System Architecture

ClothTracer follows a modular client-server architecture consisting of a frontend, backend, relational database, cloud image storage, authentication service, and an independent AI matching service.

```mermaid
flowchart TB
    U[Student / Laundry Staff]
    U --> FE[React Frontend]

    FE --> AUTH[Firebase Authentication]
    FE --> API[Node.js + Express Backend]

    API --> DB[(MySQL Database)]
    API --> CLOUD[Cloudinary Image Storage]
    API --> AI[Python FastAPI Service]

    AI --> CLIP[CLIP Image Embedding Model]
    CLIP --> MATCH[Similarity Matching]
    MATCH --> API
```

### Architecture Components

| Component | Responsibility |
|---|---|
| Frontend | Student and staff user interfaces |
| Backend | Application logic and REST API handling |
| MySQL | User, laundry, and historical records |
| Firebase | Google authentication |
| Cloudinary | Clothing image storage |
| FastAPI | AI matching service |
| CLIP | Image representation and similarity comparison |

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | MySQL |
| Authentication | Firebase Google Authentication |
| Image Storage | Cloudinary |
| AI Framework | Python FastAPI |
| AI Model | OpenAI CLIP (`openai/clip-vit-base-patch32`) |
| Image Processing | Python |
| Version Control | Git and GitHub |
| Deployment | Railway |

### Why These Technologies?

- **React.js:** Provides a component-based and interactive user interface.
- **Node.js and Express.js:** Handle application logic, API requests, and database operations.
- **MySQL:** Maintains structured and persistent laundry records.
- **Firebase:** Simplifies Google-based authentication.
- **Cloudinary:** Provides cloud-based image storage and management.
- **FastAPI:** Allows the AI matching functionality to operate as a separate service.
- **CLIP:** Enables visual similarity comparison between clothing images.

---

## Database Management

ClothTracer uses MySQL as its primary relational database.

The database maintains the application's structured information, including:

- Student information
- Laundry submission records
- Clothing image references
- Laundry history
- Relevant identification and collection information

### Database Responsibilities

1. Store and retrieve student information.
2. Maintain digital laundry slip records.
3. Track laundry submissions and associated details.
4. Maintain historical laundry records.
5. Support communication between the application backend and AI service.

Cloudinary is used separately for image storage, while MySQL maintains the corresponding application records.

---

## Authentication and Security

ClothTracer incorporates authentication and data management mechanisms to provide controlled access to the platform.

- Google authentication through Firebase.
- Backend API validation.
- Role-based access to student and staff functionality.
- Environment-based configuration for sensitive credentials.
- Centralized database management.
- Cloud-based image storage.

Sensitive credentials and API keys should be maintained in environment variables and must not be committed to the public repository.

---

## Getting Started

Follow these steps to set up ClothTracer locally.

### Prerequisites

Make sure the following software is installed:

| Requirement | Purpose |
|---|---|
| Node.js and npm | Frontend and backend execution |
| Python 3.10+ | AI matching service |
| MySQL Server | Database |
| Git | Repository cloning |
| Firebase Account | Google authentication configuration |
| Cloudinary Account | Image storage configuration |

### 1. Clone the Repository

```bash
git clone https://github.com/taashvi2109/UCS503P-202627-Cloth-Tracer.git

cd UCS503P-202627-Cloth-Tracer
```

### 2. Backend Setup

Navigate to the backend source directory.

Install the required Node.js dependencies:

```bash
npm install
```

Configure the backend environment variables, including:

- MySQL database configuration
- Firebase authentication configuration
- Cloudinary credentials
- Backend port and other required settings

Start the backend using the project's configured start script.

### 3. Database Setup

1. Install and start MySQL Server.
2. Create the required ClothTracer database.
3. Configure the database connection details.
4. Apply the project's database schema.
5. Verify that the backend can communicate with MySQL.

### 4. Frontend Setup

Navigate to the frontend directory.

Install dependencies:

```bash
npm install
```

Configure the Firebase client settings and backend API URL.

Start the development server using:

```bash
npm run dev
```

### 5. AI Service Setup

Navigate to the Python AI service directory.

Create and activate a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install the Python dependencies:

```bash
pip install -r requirements.txt
```

Configure the AI service and CLIP model before starting the FastAPI application using its configured Uvicorn entry point.

**Note:** The exact directory names, environment variable names, database initialization commands, and startup scripts should match the current source code.

---

## Deployment

ClothTracer is deployed using Railway.

The deployment architecture separates the application components so that the frontend and backend can communicate through configured service URLs.

| Component | Hosting / Service |
|---|---|
| Frontend | Railway |
| Backend | Railway |
| Database | MySQL |
| Image Storage | Cloudinary |
| AI Matching | Python FastAPI |

The deployed application uses environment-based configuration for database connections, authentication, image storage, and service communication.

---

## Testing and Verification

The application can be evaluated through the following functional testing scenarios:

| Test Scenario | Expected Result |
|---|---|
| Student Registration | Student account is created successfully |
| Google Login | Authentication is completed |
| Laundry Submission | Digital laundry record is generated |
| Image Upload | Clothing images are stored |
| Laundry History | Previous records are displayed |
| AI Matching | Top five potential matches are displayed |
| Ownership Response | Candidate can claim or reject a match |
| Collection Confirmation | Image cleanup is initiated |
| Historical Records | SQL records remain available |

---

## Project Structure

The repository follows the UCS503P project template structure.

```text
UCS503P-202627-Cloth-Tracer/
│
├── .github/
│   └── workflows/
│
├── assets/
│   └── Project screenshots and assets
│
├── code/
│   └── Application source code
│       ├── frontend/
│       ├── backend/
│       └── AI service/
│
├── docs/
│   └── Project documentation
│
├── journals/
│   └── Team member journals
│
├── project-proposal/
│   └── Project proposal
│
├── project-report-prototype-stage/
│
├── project-report-final/
│   └── Final project report
│
├── LICENSE
├── Makefile
├── mkdocs.yml
└── README.md
```

*The application subdirectory names above are illustrative; retain the actual directory names present in the repository.*

---

## Future Scope

The following enhancements can be explored in future versions:

- Real-time laundry status notifications.
- Improved AI matching accuracy.
- Advanced image similarity and ranking mechanisms.
- Automated laundry status updates.
- Detailed administrative analytics and reports.
- Enhanced complaint tracking and resolution.
- Mobile-friendly application experience.
- More advanced laundry tracking and operational management.

---

## Team

**Group 3C5A**

| Team Member | Roll Number |
|---|---|
| Taashvi Aggarwal | Add Roll Number |
| Minkal | Add Roll Number |
| Anshika | Add Roll Number |

**Institution:** Thapar Institute of Engineering and Technology

**Course:** UCS503P – Software Engineering (2026–27)

---

## Project Documentation

| Resource | Description |
|---|---|
| [Source Code](https://github.com/taashvi2109/UCS503P-202627-Cloth-Tracer) | Complete project repository |
| Project Proposal | Initial project objectives and planning |
| Final Project Report | Detailed implementation and project outcomes |
| Installation Guide | Local environment setup and execution |
| API Documentation | Backend and AI service API details |

---

## Conclusion

ClothTracer aims to transform the traditional hostel laundry process into a more organized, transparent, and technology-driven system.

By combining digital laundry records, centralized management, cloud-based image storage, and AI-powered clothing identification, the platform addresses common challenges associated with misplaced clothes and manual laundry tracking.

The project demonstrates the practical application of full-stack web development, database management, cloud integration, and artificial intelligence in solving a real-world campus problem.

---

**ClothTracer — Making Hostel Laundry Smarter, Simpler, and More Accountable.**
