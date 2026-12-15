async function gemini(prompt) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('Gemini API key is not configured');
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      signal: AbortSignal.timeout(20000),
      method: 'POST',
      headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, responseMimeType: 'application/json' },
      }),
    },
  );
  if (!r.ok) throw new Error(`Gemini API returned HTTP ${r.status}`);
  const j = await r.json();
  return j.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
}
async function grok(prompt) {
  const key = process.env.GROK_API_KEY;
  if (!key) throw new Error('Grok API key is not configured');
  const r = await fetch('https://api.x.ai/v1/chat/completions', {
    signal: AbortSignal.timeout(20000),
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.GROK_MODEL || 'grok-3-mini',
      messages: [
        { role: 'system', content: 'Return valid JSON only.' },
        { role: 'user', content: prompt },
      ],
      response_format: { type: 'json_object' },
    }),
  });
  if (!r.ok) throw new Error(`Grok API returned HTTP ${r.status}`);
  const j = await r.json();
  return j.choices?.[0]?.message?.content || '';
}
exports.generate = async (prompt) => {
  let first;
  try {
    return { provider: 'Gemini', text: await gemini(prompt) };
  } catch (e) {
    first = e;
  }
  try {
    return { provider: 'Grok (fallback)', text: await grok(prompt) };
  } catch (e) {
    throw new Error(`AI unavailable. Gemini: ${first.message}. Grok: ${e.message}`);
  }
};
