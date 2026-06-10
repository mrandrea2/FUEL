# FUEL — Sports Nutrition Lab

App di nutrizione sportiva di **Human Performance Lab** (Andrea Bertelli), nello stesso stile di ATLAS.

## Funzionalità

- **Calcolatori** — BMI, indice di adiposità (BAI), % massa grassa (Deurenberg), massa magra, metabolismo basale (Mifflin / Harris / Katch-McArdle), dispendio totale con **LAF** e dispendio sportivo con **MET**, obiettivo calorico e ripartizione macro.
- **Genera dieta** — piano alimentare generato dall'IA sul tuo fabbisogno, con export **PDF** brandizzato.
- **Integratori** — libreria evidence-based + protocollo personalizzato generato dall'IA.
- **Consigli IA** — consulente di nutrizione sportiva che usa il tuo profilo.

## Stack

React + Vite · Vercel serverless function (`/api/chat`) come proxy verso l'API Anthropic · jsPDF.

## Sviluppo locale

```bash
npm install
npm run dev
```

> Le funzioni IA richiedono il deploy su Vercel (le serverless function in `/api` non girano con `vite dev`). In locale i calcolatori funzionano comunque.

## Deploy su Vercel

1. Crea un repository GitHub con questo progetto e importalo su Vercel.
2. In **Settings → Environment Variables** aggiungi:

   | Nome | Valore |
   |------|--------|
   | `ANTHROPIC_API_KEY` | la tua chiave API Anthropic |

3. Deploy. Vercel rileva Vite e le function in `/api` automaticamente.

## Configurazione

- Modello IA: impostato in `api/chat.js` (`MODEL = 'claude-sonnet-4-6'`).
- `maxDuration = 60` già impostato per evitare timeout.
- `max_tokens` ampio per evitare troncamento del JSON della dieta.

## Personalizzazione branding

- Colori e font: `src/index.css` (variabili `--orange`, `--navy-*`, Bebas Neue + Barlow).
- Contatti / Calendly / versione: in cima a `src/App.jsx`.

---

**Andrea Bertelli** — Preparatore fisico · humanperformancelab.app@gmail.com
Prenota: https://calendly.com/humanperformancelab-app/30min

FUEL v1.0.0
