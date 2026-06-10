// ============================================================
// FUEL — Client API verso le serverless function (/api/chat)
// ============================================================

const ENDPOINT = '/api/chat';

// Chiamata generica. system + messages → testo della risposta.
export async function askClaude({ system, messages, maxTokens = 2000 }) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system, messages, maxTokens }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Errore server (${res.status})`);
  }
  const data = await res.json();
  return data.text || '';
}

// Estrae il primo blocco JSON valido da una risposta testuale.
export function parseJSON(text) {
  if (!text) return null;
  let clean = text.trim().replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();
  // fallback: ritaglia dal primo { all'ultimo }
  const first = clean.indexOf('{');
  const last = clean.lastIndexOf('}');
  if (first !== -1 && last !== -1) clean = clean.slice(first, last + 1);
  try {
    return JSON.parse(clean);
  } catch {
    return null;
  }
}

// Riassunto del profilo utente da iniettare nel contesto IA.
export function profileContext(p) {
  if (!p) return 'Profilo non disponibile.';
  const parts = [];
  if (p.sesso) parts.push(`Sesso: ${p.sesso === 'M' ? 'uomo' : 'donna'}`);
  if (p.eta) parts.push(`Età: ${p.eta} anni`);
  if (p.peso) parts.push(`Peso: ${p.peso} kg`);
  if (p.altezza) parts.push(`Altezza: ${p.altezza} cm`);
  if (p.bmi) parts.push(`BMI: ${p.bmi}`);
  if (p.bodyFat) parts.push(`Massa grassa stimata: ${p.bodyFat}%`);
  if (p.bmr) parts.push(`Metabolismo basale: ${p.bmr} kcal`);
  if (p.tdee) parts.push(`Dispendio totale (TDEE): ${p.tdee} kcal`);
  if (p.metDaily) parts.push(`Dispendio sportivo medio: ${p.metDaily} kcal/die`);
  if (p.goalLabel) parts.push(`Obiettivo: ${p.goalLabel}`);
  if (p.targetKcal) parts.push(`Calorie target: ${p.targetKcal} kcal`);
  return parts.join('. ') + '.';
}
