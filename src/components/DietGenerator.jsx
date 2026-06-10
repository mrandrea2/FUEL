import { useState } from 'react';
import { jsPDF } from 'jspdf';
import { askClaude, parseJSON, profileContext } from '../lib/api.js';
import { fmt } from '../lib/calculations.js';

const DIETS = [
  { value: 'onnivora', label: 'Onnivora' },
  { value: 'vegetariana', label: 'Vegetariana' },
  { value: 'vegana', label: 'Vegana' },
  { value: 'mediterranea', label: 'Mediterranea' },
  { value: 'lowcarb', label: 'Low-carb' },
];

function dietSystem() {
  return `Sei un biologo-nutrizionista esperto in nutrizione sportiva (metodo di Andrea Bertelli, Human Performance Lab).
Genera un piano alimentare giornaliero in ITALIANO, realistico e bilanciato per un atleta.
Rispondi ESCLUSIVAMENTE con un oggetto JSON valido, senza testo prima o dopo, senza backtick markdown.

Struttura ESATTA richiesta:
{
  "titolo": "stringa breve",
  "kcal": numero,
  "macro": { "proteine": numero_g, "carboidrati": numero_g, "grassi": numero_g },
  "pasti": [
    { "nome": "Colazione", "kcal": numero, "alimenti": [ { "alimento": "stringa", "quantita": "stringa con unità" } ] }
  ],
  "note": "consigli pratici su timing, idratazione e adattamenti (max 3 frasi)"
}

Regole: rispetta le calorie e i macro target indicati (tolleranza ±5%). Usa alimenti comuni reperibili in Italia, con quantità in grammi. Distribuisci i pasti richiesti. Rispetta le preferenze e le esclusioni alimentari.`;
}

export default function DietGenerator({ profile, ready, goTo }) {
  const [nPasti, setNPasti] = useState(4);
  const [dieta, setDieta] = useState('onnivora');
  const [escludi, setEscludi] = useState('');
  const [note, setNote] = useState('');
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generate = async () => {
    setError(''); setLoading(true); setPlan(null);
    const target = profile.targetKcal || 2200;
    const m = profile.macros;
    const macroLine = m ? `Macro target: ${m.prot}g proteine, ${m.carb}g carboidrati, ${m.fat}g grassi.` : '';
    const prompt = `Profilo atleta: ${profileContext(profile)}
${macroLine}
Genera un piano alimentare da circa ${target} kcal, suddiviso in ${nPasti} pasti.
Tipo di alimentazione: ${dieta}.
${escludi ? `Alimenti/categorie da ESCLUDERE: ${escludi}.` : ''}
${note ? `Preferenze aggiuntive: ${note}.` : ''}`;

    try {
      const text = await askClaude({
        system: dietSystem(),
        messages: [{ role: 'user', content: prompt }],
        maxTokens: 4000,
      });
      const json = parseJSON(text);
      if (!json || !json.pasti) throw new Error('Risposta non valida, riprova.');
      setPlan(json);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const exportPDF = () => {
    if (!plan) return;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const W = 210; let y = 0;
    // Header
    doc.setFillColor(10, 14, 26); doc.rect(0, 0, W, 32, 'F');
    doc.setFillColor(255, 107, 53); doc.rect(0, 32, W, 1.5, 'F');
    doc.setTextColor(255, 107, 53); doc.setFont('helvetica', 'bold'); doc.setFontSize(26);
    doc.text('FUEL', 14, 18);
    doc.setTextColor(180, 188, 200); doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    doc.text('SPORTS NUTRITION LAB  ·  by Human Performance Lab', 14, 25);
    doc.setTextColor(255, 255, 255); doc.setFontSize(11);
    doc.text(plan.titolo || 'Piano alimentare', W - 14, 18, { align: 'right' });
    y = 44;

    // Riepilogo
    doc.setTextColor(20, 28, 48); doc.setFont('helvetica', 'bold'); doc.setFontSize(13);
    doc.text('Riepilogo nutrizionale', 14, y); y += 7;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(60, 68, 88);
    const macro = plan.macro || {};
    doc.text(`Calorie: ${plan.kcal || '-'} kcal   |   Proteine: ${macro.proteine || '-'} g   |   Carboidrati: ${macro.carboidrati || '-'} g   |   Grassi: ${macro.grassi || '-'} g`, 14, y);
    y += 5;
    if (profile.goalLabel) { doc.text(`Obiettivo: ${profile.goalLabel}`, 14, y); y += 5; }
    y += 4;

    // Pasti
    (plan.pasti || []).forEach(pasto => {
      if (y > 260) { doc.addPage(); y = 20; }
      doc.setFillColor(245, 247, 251); doc.rect(14, y - 5, W - 28, 9, 'F');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(20, 28, 48);
      doc.text(String(pasto.nome || 'Pasto'), 16, y + 1);
      doc.setTextColor(255, 107, 53);
      doc.text(`${pasto.kcal || ''} kcal`, W - 16, y + 1, { align: 'right' });
      y += 9;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(50, 58, 78);
      (pasto.alimenti || []).forEach(f => {
        if (y > 275) { doc.addPage(); y = 20; }
        doc.text(`•  ${f.alimento}`, 18, y);
        doc.setTextColor(120, 128, 148);
        doc.text(String(f.quantita || ''), W - 16, y, { align: 'right' });
        doc.setTextColor(50, 58, 78);
        y += 5.5;
      });
      y += 4;
    });

    // Note
    if (plan.note) {
      if (y > 250) { doc.addPage(); y = 20; }
      doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(20, 28, 48);
      doc.text('Note', 14, y); y += 6;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(60, 68, 88);
      const lines = doc.splitTextToSize(plan.note, W - 28);
      doc.text(lines, 14, y); y += lines.length * 5 + 4;
    }

    // Footer
    const ph = doc.internal.pageSize.getHeight();
    doc.setDrawColor(220, 224, 232); doc.line(14, ph - 18, W - 14, ph - 18);
    doc.setFontSize(8.5); doc.setTextColor(120, 128, 148);
    doc.text('Andrea Bertelli — Preparatore fisico  ·  humanperformancelab.app@gmail.com', 14, ph - 12);
    doc.text('Documento informativo, non sostituisce prescrizione medica.', 14, ph - 7.5);
    doc.text('FUEL v1.0.0', W - 14, ph - 7.5, { align: 'right' });

    doc.save('FUEL-piano-alimentare.pdf');
  };

  return (
    <>
      <div className="card">
        <div className="card-title"><span className="dot" /> Genera la tua dieta</div>
        <div className="card-sub">
          L'IA crea un piano alimentare sul tuo fabbisogno calorico.
          {!ready && ' Suggerito: compila prima i Calcolatori.'}
        </div>

        {ready ? (
          <div className="callout" style={{ marginBottom: 18 }}>
            <span className="i">{'\u{1F3AF}'}</span>
            <span>Target dal tuo profilo: <strong style={{ color: 'var(--orange-bright)' }}>{fmt(profile.targetKcal)} kcal</strong>
              {profile.macros && <> · {profile.macros.prot}P / {profile.macros.carb}C / {profile.macros.fat}G</>}
              {profile.goalLabel && <> · {profile.goalLabel}</>}</span>
          </div>
        ) : (
          <div className="callout" style={{ marginBottom: 18 }}>
            <span className="i">{'\u2139\uFE0F'}</span>
            <span>Senza profilo userò un target di 2200 kcal. <button className="chip" style={{ marginLeft: 6 }} onClick={() => goTo('calc')}>Vai ai Calcolatori</button></span>
          </div>
        )}

        <div className="grid grid-2" style={{ marginBottom: 16 }}>
          <div className="field">
            <label>Numero di pasti</label>
            <select value={nPasti} onChange={e => setNPasti(parseInt(e.target.value))}>
              {[3, 4, 5, 6].map(n => <option key={n} value={n}>{n} pasti</option>)}
            </select>
          </div>
          <div className="field">
            <label>Tipo di alimentazione</label>
            <select value={dieta} onChange={e => setDieta(e.target.value)}>
              {DIETS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
            </select>
          </div>
        </div>

        <div className="field" style={{ marginBottom: 16 }}>
          <label>Alimenti da escludere</label>
          <input value={escludi} onChange={e => setEscludi(e.target.value)} placeholder="es. lattosio, frutta secca, maiale..." />
        </div>
        <div className="field" style={{ marginBottom: 18 }}>
          <label>Preferenze / note</label>
          <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="es. colazione salata, niente integratori, pasti veloci da preparare..." />
        </div>

        <button className="btn btn-block" onClick={generate} disabled={loading}>
          {loading ? <><div className="spinner" /> Generazione in corso...</> : <>{'\u2728'} Genera piano alimentare</>}
        </button>

        {error && <div className="callout" style={{ marginTop: 14, borderColor: 'var(--red)' }}><span className="i" style={{ color: 'var(--red)' }}>{'\u26A0\uFE0F'}</span><span>{error}</span></div>}
      </div>

      {plan && (
        <div className="card fade">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div className="card-title" style={{ margin: 0 }}><span className="dot" /> {plan.titolo || 'Il tuo piano'}</div>
            <button className="btn btn-ghost" onClick={exportPDF}>{'\u2B07\uFE0F'} Scarica PDF</button>
          </div>
          <div className="card-sub" style={{ marginTop: 8 }}>
            {fmt(plan.kcal)} kcal · {plan.macro?.proteine}g P · {plan.macro?.carboidrati}g C · {plan.macro?.grassi}g G
          </div>

          {plan.macro && plan.kcal && (
            <div className="macro-bar" style={{ marginTop: 4 }}>
              <div className="p" style={{ width: `${(plan.macro.proteine * 4 / plan.kcal) * 100}%` }} />
              <div className="c" style={{ width: `${(plan.macro.carboidrati * 4 / plan.kcal) * 100}%` }} />
              <div className="f" style={{ width: `${(plan.macro.grassi * 9 / plan.kcal) * 100}%` }} />
            </div>
          )}

          <div style={{ marginTop: 16 }}>
            {(plan.pasti || []).map((pasto, i) => (
              <div className="meal" key={i}>
                <div className="meal-head">
                  <h4>{pasto.nome}</h4>
                  <span className="kcal">{pasto.kcal} kcal</span>
                </div>
                <div className="meal-body">
                  {(pasto.alimenti || []).map((f, j) => (
                    <div className="food" key={j}>
                      <span>{f.alimento}</span>
                      <span className="q">{f.quantita}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {plan.note && (
            <div className="callout" style={{ marginTop: 16 }}>
              <span className="i">{'\u{1F4A1}'}</span>
              <span>{plan.note}</span>
            </div>
          )}
        </div>
      )}
    </>
  );
}
