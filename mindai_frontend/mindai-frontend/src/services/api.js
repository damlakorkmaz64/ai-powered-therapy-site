
import axios from 'axios';

const API_URL = 'http://localhost:8000';

export const analyzeEntry = async ({ text, mood, stress }) => {
  const response = await axios.post(`${API_URL}/analyze`,
    { text, mood, stress },
    {
      headers: { 'Content-Type': 'application/json' }
    }
  );
  return response.data;
};
