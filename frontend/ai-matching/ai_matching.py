
from PIL import Image
from transformers import CLIPProcessor, CLIPModel
import torch

MODEL_NAME = "openai/clip-vit-base-patch32"

print("Loading AI model...")

processor = CLIPProcessor.from_pretrained(MODEL_NAME)
model = CLIPModel.from_pretrained(MODEL_NAME)
model.eval()

def get_image_embedding(image_path):
    image = Image.open(image_path).convert("RGB")
    inputs = processor(images=image, return_tensors="pt")

    with torch.no_grad():
        features = model.get_image_features(**inputs)

        # Compatible with different Transformers output formats
        if hasattr(features, "pooler_output"):
            features = features.pooler_output
        elif not isinstance(features, torch.Tensor):
            features = features[0]

        features = features / features.norm(
            p=2, dim=-1, keepdim=True
        )

    return features.squeeze(0)

def compare_images(query_path, reference_paths):
    query_embedding = get_image_embedding(query_path)
    results = []

    for path in reference_paths:
        reference_embedding = get_image_embedding(path)
        similarity = torch.dot(
            query_embedding, reference_embedding
        ).item()

        results.append((path, similarity))

    return sorted(results, key=lambda item: item[1], reverse=True)

if __name__ == "__main__":
    print("ClothTracer AI matching module is ready.")
    print("Next: add reference clothing photos and test matching.")


    reference_folder = "frontend/ai-matching/reference_clothes"
    query_image = "frontend/ai-matching/unknown_clothes/unknown.jpg"

    import os  

    reference_images = [
        os.path.join(reference_folder, filename)
        for filename in os.listdir(reference_folder)
        if filename.lower().endswith((".jpg", ".jpeg", ".png"))
    ]

    if not reference_images:
        print("No reference images found!")
    elif not os.path.exists(query_image):
        print("Add unknown.jpg to the unknown_clothes folder!")
    else:
        matches = compare_images(query_image, reference_images)

        print("\nTop clothing matches:")
        for path, score in matches[:3]:
            print(f"{path} | Similarity: {score:.4f}")
