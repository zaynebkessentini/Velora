const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export async function generateOutfits(token, occasion) {
  const response = await fetch(`${API}/api/ai/outfits`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ occasion })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Stylist request failed (${response.status}).`);
  return data;
}

export async function analyzeGaps(token) {
  const response = await fetch(`${API}/api/ai/gaps`, { headers: { Authorization: `Bearer ${token}` } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Analysis request failed (${response.status}).`);
  return data;
}
