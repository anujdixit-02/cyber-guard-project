
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000";

export const checkAPIStatus = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/`);
    return response.ok;
  } catch (error) {
    console.error("CyberGuard API error:", error);
    return false;
  }
};

export const getFeatureSchema = async () => {
  const response = await fetch(`${API_BASE_URL}/features`);

  if (!response.ok) {
    throw new Error("Unable to load model feature schema");
  }

  return response.json();
};

export const predictTraffic = async (data) => {
  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ data }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.detail || "Prediction failed");
  }

  return result;
};

export default API_BASE_URL;
