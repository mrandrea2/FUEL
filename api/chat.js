// ============================================================
// FUEL — Serverless proxy verso l'API Anthropic
// Vercel Node runtime.  La chiave resta lato server (ANTHROPIC_API_KEY).
// ============================================================

export const config = { maxDuration: 60 };

const MODEL = 'claude-sonnet-4-6';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Metodo non consentito' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY non configurata su Vercel.' });
  }

  try {
    const { system, messages, maxTokens = 2000 } = req.body || {};
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messaggi mancanti.' });
    }

    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: Math.min(Math.max(maxTokens, 256), 8000),
        system: system || undefined,
        messages,
      }),
    });

    if (!r.ok) {
      const detail = await r.text();
      return res.status(r.status).json({ error: `API Anthropic: ${detail.slice(0, 300)}` });
    }

    const data = await r.json();
    const text = (data.content || [])
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('\n');

    return res.status(200).json({ text });
  } catch (e) {
    return res.status(500).json({ error: e.message || 'Errore interno.' });
  }
}
