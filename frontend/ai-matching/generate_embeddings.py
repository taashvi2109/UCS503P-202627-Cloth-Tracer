
import os
import json
import requests
import mysql.connector

from pathlib import Path
from io import BytesIO
from PIL import Image
from dotenv import load_dotenv

import torch
from transformers import CLIPProcessor, CLIPModel


# ==========================================
# 1. LOAD BACKEND ENVIRONMENT VARIABLES
# ==========================================

PROJECT_ROOT = Path(__file__).resolve().parents[2]
ENV_PATH = PROJECT_ROOT / "laundry-backend" / ".env"

load_dotenv(ENV_PATH)

print("Environment file:", ENV_PATH)


# ==========================================
# 2. CONNECT TO MYSQL
# ==========================================

db_config = {
    "host": os.getenv("DB_HOST", "localhost"),
    "port": int(os.getenv("DB_PORT", "3307")),
    "user": os.getenv("DB_USER", "root"),
    "password": os.getenv("DB_PASSWORD", ""),
    "database": os.getenv("DB_NAME", "clothtracer")
}

print("Connecting to MySQL...")

connection = mysql.connector.connect(**db_config)
cursor = connection.cursor(dictionary=True)

print("MySQL connected successfully!")


# ==========================================
# 3. LOAD CLIP MODEL
# ==========================================

MODEL_NAME = "openai/clip-vit-base-patch32"

print("Loading CLIP model...")

processor = CLIPProcessor.from_pretrained(MODEL_NAME)
model = CLIPModel.from_pretrained(MODEL_NAME)

model.eval()

print("CLIP model loaded successfully!")


# ==========================================
# 4. GENERATE IMAGE EMBEDDING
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

    return features.squeeze(0).cpu().tolist()


# ==========================================
# 5. FETCH CLOUDINARY IMAGES FROM MYSQL
# ==========================================

cursor.execute("""
    SELECT image_id, image_url
    FROM cloth_images
    WHERE image_url LIKE 'https://res.cloudinary.com/%'
    ORDER BY image_id ASC
""")

images = cursor.fetchall()

print("Total clothing images found:", len(images))


# ==========================================
# 6. CHECK ALREADY PROCESSED IMAGES
# ==========================================

cursor.execute("""
    SELECT image_id
    FROM cloth_image_embeddings
""")

processed_ids = {
    row["image_id"] for row in cursor.fetchall()
}

print("Already processed images:", len(processed_ids))


# ==========================================
# 7. PROCESS CLOUDINARY IMAGES
# ==========================================

successful = 0
skipped = 0
failed = 0

for image_record in images:

    image_id = image_record["image_id"]
    image_url = image_record["image_url"]

    if image_id in processed_ids:
        skipped += 1
        continue

    try:

        print(f"\nProcessing image ID: {image_id}")

        # Download image from Cloudinary
        response = requests.get(
            image_url,
            timeout=30
        )

        response.raise_for_status()

        image = Image.open(
            BytesIO(response.content)
        ).convert("RGB")

        # Generate embedding
        embedding = generate_embedding(image)

        # Save embedding in MySQL
        cursor.execute("""
            INSERT INTO cloth_image_embeddings
            (image_id, embedding, model_name)
            VALUES (%s, %s, %s)
        """, (
            image_id,
            json.dumps(embedding),
            MODEL_NAME
        ))

        connection.commit()

        successful += 1

        print(f"Image {image_id} processed successfully!")

    except Exception as error:

        connection.rollback()

        failed += 1

        print(f"Error processing image {image_id}: {error}")


# ==========================================
# 8. FINAL SUMMARY
# ==========================================

print("\n========== EMBEDDING SUMMARY ==========")

print("Total images:", len(images))
print("Successfully processed:", successful)
print("Already processed:", skipped)
print("Failed:", failed)

cursor.close()
connection.close()

print("\nEmbedding generation completed!")
