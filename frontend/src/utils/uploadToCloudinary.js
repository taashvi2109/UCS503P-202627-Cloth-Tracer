import axios from "axios";

const uploadToCloudinary = async (imageFile) => {
  const formData = new FormData();

  formData.append("file", imageFile);

  formData.append(
    "upload_preset",
    "mangla_laundry_images"
  );

  const response = await axios.post(
    "https://api.cloudinary.com/v1_1/yrqs5ibi/image/upload",
    formData
  );

  return response.data.secure_url;
};

export default uploadToCloudinary;