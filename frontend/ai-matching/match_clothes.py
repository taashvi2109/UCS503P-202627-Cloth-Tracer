
import os
import json
import numpy as np
import mysql.connector
import cloudinary
import cloudinary.uploader

from pathlib import Path
from io import BytesIO
from PIL import Image
from dotenv import load_dotenv

import torch
from transformers import CLIPProcessor, CLIPModel

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware


# ==========================================
# 1. LOAD ENVIRONMENT VARIABLES
# ==========================================

CURRENT_DIR = Path(__file__).resolve().parent

# Local development: locate the repository root containing laundry-backend/.env.
# Railway: environment variables are injected by the service, so .env is optional.
PROJECT_ROOT = next(
    (
        path for path in [CURRENT_DIR, *CURRENT_DIR.parents]
        if (path / "laundry-backend" / ".env").exists()
    ),
    CURRENT_DIR
)

ENV_PATH = PROJECT_ROOT / "laundry-backend" / ".env"

if ENV_PATH.exists():
    load_dotenv(ENV_PATH, override=False)
    print("Loaded local environment file:", ENV_PATH)
else:
    print("No local .env file found; using injected environment variables.")

print("Environment variables initialized.")


# ==========================================
# 2. MYSQL CONFIGURATION
# ==========================================

db_config = {
    "host": os.getenv("DB_HOST", "localhost"),
    "port": int(os.getenv("DB_PORT", "3307")),
    "user": os.getenv("DB_USER", "root"),
    "password": os.getenv("DB_PASSWORD", ""),
    "database": os.getenv("DB_NAME", "clothtracer")
}


# ==========================================
# 3. CLOUDINARY CONFIGURATION
# ==========================================

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True
)


def upload_to_cloudinary(image_bytes):

    if not all([
        os.getenv("CLOUDINARY_CLOUD_NAME"),
        os.getenv("CLOUDINARY_API_KEY"),
        os.getenv("CLOUDINARY_API_SECRET")
    ]):
        raise Exception("Cloudinary credentials are missing in .env")

    result = cloudinary.uploader.upload(
        BytesIO(image_bytes),
        folder="clothtracer/lost_found",
        resource_type="image"
    )

    return result["secure_url"]


# ==========================================
# 4. LOAD CLIP MODEL
# ==========================================

MODEL_NAME = "openai/clip-vit-base-patch32"

print("Loading CLIP model...")

processor = CLIPProcessor.from_pretrained(MODEL_NAME)
model = CLIPModel.from_pretrained(MODEL_NAME)

model.eval()

print("CLIP model ready!")


# ==========================================
# 5. CREATE FASTAPI APP
# ==========================================

app = FastAPI(
    title="ClothTracer AI Lost & Found API",
    description="AI clothing matching with Cloudinary and MySQL",
    version="2.1"
)


# ==========================================
# CORS CONFIGURATION
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "https://splendid-enchantment-production-816de9ba.up.railway.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# 6. GENERATE IMAGE EMBEDDING
# ==========================================

def generate_embedding(image):

    image = image.convert("RGB")

    inputs = processor(
        images=image,
        return_tensors="pt"
    )

    with torch.no_grad():

        features = model.get_image_features(**inputs)

        if hasattr(features, "pooler_output"):
            features = features.pooler_output

        elif not isinstance(features, torch.Tensor):
            features = features[0]

        features = features / features.norm(
            p=2,
            dim=-1,
            keepdim=True
        )

    return features.squeeze(0).cpu().numpy().astype(np.float32)


# ==========================================
# 7. FETCH DATABASE EMBEDDINGS + STUDENT DETAILS
# ==========================================

def fetch_embeddings(connection):

    cursor = connection.cursor(dictionary=True)

    try:

        cursor.execute("""
            SELECT
                ci.image_id,
                ci.item_id,
                ci.image_url,

                li.item_type,

                lr.student_id AS user_id,

                u.name,
                u.roll_number,
                u.hostel,
                u.phone_number,

                e.embedding

            FROM cloth_images ci

            INNER JOIN cloth_image_embeddings e
                ON ci.image_id = e.image_id

            INNER JOIN laundry_items li
                ON ci.item_id = li.item_id

            INNER JOIN laundry_records lr
                ON li.record_id = lr.record_id

            INNER JOIN users u
                ON lr.student_id = u.user_id

            WHERE e.model_name = %s

            AND ci.image_url LIKE 'https://res.cloudinary.com/%%'

        """, (MODEL_NAME,))

        return cursor.fetchall()

    finally:

        cursor.close()


# ==========================================
# 8. FIND TOP 5 UNIQUE STUDENTS
# ==========================================

def find_top_candidates(query_embedding, database_images):

    student_matches = {}

    for record in database_images:

        try:

            stored_embedding = np.asarray(
                json.loads(record["embedding"]),
                dtype=np.float32
            )

            if stored_embedding.shape != query_embedding.shape:
                continue

            if not np.all(np.isfinite(stored_embedding)):
                continue

            # Cosine similarity
            similarity = float(
                np.dot(query_embedding, stored_embedding)
            )

            candidate = {
                "user_id": record["user_id"],
                "name": record["name"],
                "roll_number": record["roll_number"],
                "hostel": record["hostel"],
                "phone_number": record["phone_number"],

                "image_id": record["image_id"],
                "item_id": record["item_id"],
                "image_url": record["image_url"],
                "item_type": record["item_type"],

                "similarity": similarity,
                "similarity_score": round(similarity, 6),
                "similarity_percentage": round(
                    similarity * 100, 2
                )
            }

            user_id = record["user_id"]

            # Keep highest matching image per student
            if (
                user_id not in student_matches
                or similarity > student_matches[user_id]["similarity"]
            ):
                student_matches[user_id] = candidate

        except (ValueError, TypeError, KeyError) as error:

            print("Skipping invalid embedding:", error)
            continue

    # Sort unique students by similarity
    sorted_candidates = sorted(
        student_matches.values(),
        key=lambda x: x["similarity"],
        reverse=True
    )

    return sorted_candidates[:5]


# ==========================================
# 9. SAVE UNKNOWN CLOTHING IN MYSQL
# ==========================================

def save_unidentified_clothing(connection, image_url):

    cursor = connection.cursor()

    try:

        cursor.execute("""
            INSERT INTO unidentified_clothes
            (image_url, status)

            VALUES (%s, %s)

        """, (
            image_url,
            "Pending AI Match"
        ))

        return cursor.lastrowid

    finally:

        cursor.close()


# ==========================================
# 10. SAVE TOP CANDIDATES IN MYSQL
# ==========================================

def save_candidates(connection, unidentified_id, candidates):

    cursor = connection.cursor()

    try:

        for candidate in candidates:

            cursor.execute("""
                INSERT INTO lost_found_candidates
                (
                    unidentified_id,
                    user_id,
                    matched_image_id,
                    similarity_score,
                    review_status,
                    notification_sent
                )

                VALUES (%s, %s, %s, %s, %s, %s)

            """, (
                unidentified_id,
                candidate["user_id"],
                candidate["image_id"],
                round(candidate["similarity"], 6),
                "Pending",
                0
            ))

    finally:

        cursor.close()


# ==========================================
# 11. HOME API
# ==========================================

@app.get("/")
def home():

    return {
        "message": "ClothTracer AI Lost & Found API is running!",
        "model": MODEL_NAME,
        "status": "Ready"
    }


# ==========================================
# 12. MAIN AI MATCHING API
# ==========================================

@app.post("/match-clothes")
async def match_clothes(
    file: UploadFile = File(...)
):

    # Validate file type
    if file.content_type not in [
        "image/jpeg",
        "image/png",
        "image/webp"
    ]:

        raise HTTPException(
            status_code=400,
            detail="Please upload JPG, PNG or WEBP image."
        )

    connection = None

    try:

        # A. Read uploaded image
        image_bytes = await file.read()

        if not image_bytes:

            raise HTTPException(
                status_code=400,
                detail="Uploaded image is empty."
            )

        if len(image_bytes) > 10 * 1024 * 1024:

            raise HTTPException(
                status_code=413,
                detail="Image size must be below 10 MB."
            )

        try:

            unknown_image = Image.open(
                BytesIO(image_bytes)
            ).convert("RGB")

        except Exception:

            raise HTTPException(
                status_code=400,
                detail="Invalid image file."
            )

        # B. Generate unknown embedding
        print("Generating unknown image embedding...")

        query_embedding = generate_embedding(
            unknown_image
        )

        # C. Upload unknown clothing to Cloudinary
        print("Uploading unknown clothing to Cloudinary...")

        image_url = upload_to_cloudinary(
            image_bytes
        )

        print("Cloudinary upload successful!")

        # D. Connect to MySQL
        connection = mysql.connector.connect(
            **db_config
        )

        # E. Save unidentified clothing
        unidentified_id = save_unidentified_clothing(
            connection,
            image_url
        )

        print("Unidentified clothing ID:", unidentified_id)

        # F. Fetch student images and embeddings
        database_images = fetch_embeddings(
            connection
        )

        print("Total reference images:", len(database_images))

        # G. Find top 5 unique students
        candidates = find_top_candidates(
            query_embedding,
            database_images
        )

        print("Unique candidate students:", len(candidates))

        # H. Save candidates
        save_candidates(
            connection,
            unidentified_id,
            candidates
        )

        # I. Update admin review status
        cursor = connection.cursor()

        try:

            if candidates:

                cursor.execute("""
                    UPDATE unidentified_clothes

                    SET status = 'Pending Admin Review'

                    WHERE unidentified_id = %s

                """, (unidentified_id,))

            else:

                cursor.execute("""
                    UPDATE unidentified_clothes

                    SET status = 'Pending AI Match'

                    WHERE unidentified_id = %s

                """, (unidentified_id,))

        finally:

            cursor.close()

        # Commit database changes
        connection.commit()

        # J. Return complete matching results
        return {
            "message": "AI matching completed successfully!",

            "unidentified_id": unidentified_id,

            "unknown_image_url": image_url,

            "total_images_compared": len(database_images),

            "unique_students_found": len(candidates),

            "admin_status": (
                "Pending Admin Review"
                if candidates
                else "Pending AI Match"
            ),

            "notification_sent": False,

            "candidates": candidates,

            # Alias for frontend compatibility
            "matches": candidates
        }

    except HTTPException:

        if connection and connection.is_connected():
            connection.rollback()

        raise

    except Exception as error:

        if connection and connection.is_connected():
            connection.rollback()

        print("AI Matching Error:", str(error))

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:

        if connection and connection.is_connected():
            connection.close()


# ==========================================
# 13. SERVER READY
# ==========================================

print("ClothTracer Lost & Found module loaded!")
