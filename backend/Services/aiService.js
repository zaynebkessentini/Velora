// AI providers. Gemini and Grok (xAI) are both supported, text and photo input.
// AI_PROVIDER in .env picks the order: "auto" (Gemini first, then Grok), "grok" (Grok first, then Gemini)
// or "gemini" (Gemini only).

async function geminiParts(parts, model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite') {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('Gemini API key is not configured');
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      signal: AbortSignal.timeout(20000),
      method: 'POST',
      headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    },
  );
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(
      `Gemini API returned HTTP ${response.status}${detail ? `: ${detail.slice(0, 300)}` : ''}`,
    );
  }
  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('') || '';
}

// Grok uses the OpenAI-style chat format. `image` is optional: { mimeType, imageBase64 }.
async function grokChat(prompt, image) {
  const key = process.env.GROK_API_KEY;
  if (!key) throw new Error('Grok API key is not configured');
  const content = image
    ? [
        { type: 'text', text: prompt },
        {
          type: 'image_url',
          image_url: { url: `data:${image.mimeType};base64,${image.imageBase64}`, detail: 'high' },
        },
      ]
    : prompt;
  const response = await fetch('https://api.x.ai/v1/chat/completions', {
    signal: AbortSignal.timeout(20000),
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.GROK_MODEL || 'grok-4.7',
      messages: [
        { role: 'system', content: 'Return valid JSON only.' },
        { role: 'user', content },
      ],
      response_format: { type: 'json_object' },
    }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Grok API returned HTTP ${response.status}${detail ? `: ${detail.slice(0, 300)}` : ''}`);
  }
  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}

// The providers to try, in order.
const providerOrder = () => {
  const choice = String(process.env.AI_PROVIDER || 'auto').toLowerCase();
  if (choice === 'grok') return ['Grok', 'Gemini'];
  if (choice === 'gemini') return ['Gemini'];
  return ['Gemini', 'Grok'];
};

// Tries each provider until one answers.
async function ask({ prompt, image }) {
  const errors = [];
  for (const name of providerOrder()) {
    try {
      const text =
        name === 'Gemini'
          ? await geminiParts([
              { text: prompt },
              ...(image ? [{ inlineData: { mimeType: image.mimeType, data: image.imageBase64 } }] : []),
            ])
          : await grokChat(prompt, image);
      return { provider: errors.length ? `${name} (fallback)` : name, text };
    } catch (error) {
      errors.push(`${name}: ${error.message}`);
    }
  }
  throw new Error(`AI unavailable. ${errors.join('. ')}`);
}

exports.generate = (prompt) => ask({ prompt });
exports.analyzeImage = ({ prompt, imageBase64, mimeType }) =>
  ask({ prompt, image: { imageBase64, mimeType } });
exports.providerOrder = providerOrder;
