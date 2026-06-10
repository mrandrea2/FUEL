import { useState, useEffect } from 'react';
import {
  calcBMI, classBMI, calcBAI, calcBodyFatDeurenberg, classBodyFat,
  calcLeanMass, calcBMR_Mifflin, calcBMR_Harris, calcBMR_Katch,
  LAF_LEVELS, calcTDEE_LAF, MET_ACTIVITIES, calcMET_kcal, calcMET_dailyAvg,
  GOALS, calcTarget, calcMacros, fmt,
} from '../lib/calculations.js';

export default function Calculators({ profile, setProfile }) {
  const [sesso, setSesso] = useState(profile.sesso || 'M');
  const [eta, setEta] = useState(profile.eta || '');
  const [peso, setPeso] = useState(profile.peso || '');
  const [altezza, setAltezza] = useState(profile.altezza || '');
  const [fianchi, setFianchi] = useState('');
  const [formula, setFormula] = useState('mifflin');
  const [laf, setLaf] = useState(1.55);
  const [goal, setGoal] = useState(profile.goalValue || 'maintain');
  const [activities, setActivities] = useState([{ name: MET_ACTIVITIES[0].name, met: MET_ACTIVITIES[0].met, minuti: 90, freq: 3 }]);

  const p = parseFloat(peso) || 0;
  const h = parseFloat(altezza) || 0;
  const a = parseInt(eta) || 0;
  const hip = parseFloat(fianchi) || 0;

  const bmi = calcBMI(p, h);
  const bmiC = classBMI(bmi);
  const bai = calcBAI(hip, h);
  const bodyFat = calcBodyFatDeurenberg(bmi, a, sesso);
  const bfC = classBodyFat(bodyFat, sesso);
  const leanMass = calcLeanMass(p, bodyFat);

  const bmr =
    formula === 'mifflin' ? calcBMR_Mifflin(p, h, a, sesso)
    : formula === 'harris' ? calcBMR_Harris(p, h, a, sesso)
    : calcBMR_Katch(leanMass);

  const tdeeLAF = calcTDEE_LAF(bmr, laf);
  const met = calcMET_dailyAvg(activities, p);
  const tdeeFull = bmr ? Math.round(bmr * 1.2 + met.daily) : null; // BMR + termogenesi base + sport
  const targetKcal = calcTarget(tdeeLAF, goal);
  const macros = calcMacros(targetKcal, p, goal);
  const goalObj = GOALS.find(g => g.value === goal);

  // Sincronizza il profilo condiviso
  useEffect(() => {
    setProfile(prev => ({
      ...prev,
      sesso, eta, peso, altezza,
      bmi, bodyFat, leanMass, bmr,
      tdee: tdeeLAF, metDaily: met.daily,
      goalValue: goal, goalLabel: goalObj?.label, targetKcal, macros,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sesso, eta, peso, altezza, fianchi, formula, laf, goal, JSON.stringify(activities)]);

  const addActivity = () =>
    setActivities([...activities, { name: MET_ACTIVITIES[0].name, met: MET_ACTIVITIES[0].met, minuti: 60, freq: 2 }]);
  const removeActivity = (i) => setActivities(activities.filter((_, idx) => idx !== i));
  const updateActivity = (i, patch) =>
    setActivities(activities.map((act, idx) => idx === i ? { ...act, ...patch } : act));

  return (
    <>
      {/* ---------- DATI ANTROPOMETRICI ---------- */}
      <div className="card">
        <div className="card-title"><span className="dot" /> Dati antropometrici</div>
        <div className="card-sub">Inserisci i tuoi dati per calcolare automaticamente tutti gli indici.</div>

        <div className="grid grid-2" style={{ marginBottom: 16 }}>
          <div className="field">
            <label>Sesso</label>
            <div className="segmented">
              <button className={sesso === 'M' ? 'on' : ''} onClick={() => setSesso('M')}>Uomo</button>
              <button className={sesso === 'F' ? 'on' : ''} onClick={() => setSesso('F')}>Donna</button>
            </div>
          </div>
          <div className="field">
            <label>Età (anni)</label>
            <input type="number" inputMode="numeric" value={eta} onChange={e => setEta(e.target.value)} placeholder="es. 28" />
          </div>
        </div>

        <div className="grid grid-3">
          <div className="field">
            <label>Peso (kg)</label>
            <input type="number" inputMode="decimal" value={peso} onChange={e => setPeso(e.target.value)} placeholder="es. 75" />
          </div>
          <div className="field">
            <label>Altezza (cm)</label>
            <input type="number" inputMode="decimal" value={altezza} onChange={e => setAltezza(e.target.value)} placeholder="es. 178" />
          </div>
          <div className="field">
            <label>Circonf. fianchi (cm)</label>
            <input type="number" inputMode="decimal" value={fianchi} onChange={e => setFianchi(e.target.value)} placeholder="per BAI" />
            <span className="hint">Opzionale, per l'indice di adiposità (BAI)</span>
          </div>
        </div>
      </div>

      {/* ---------- COMPOSIZIONE CORPOREA ---------- */}
      <div className="card">
        <div className="card-title"><span className="dot" /> Composizione corporea</div>
        <div className="card-sub">BMI, indice di adiposità e stima della massa grassa.</div>

        <div className="metrics">
          <div className="metric" style={{ '--accent': 'var(--orange)' }}>
            <div><span className="value">{bmi ?? '—'}</span></div>
            <div className="label">BMI</div>
            <span className={`tag badge ${bmiC.color}`}>{bmiC.label}</span>
          </div>
          <div className="metric" style={{ '--accent': 'var(--blue)' }}>
            <div><span className="value">{bai ?? '—'}<span className="unit">%</span></span></div>
            <div className="label">Adiposità BAI</div>
            <span className="tag badge blue">{bai ? 'da fianchi' : 'inserisci fianchi'}</span>
          </div>
          <div className="metric" style={{ '--accent': 'var(--yellow)' }}>
            <div><span className="value">{bodyFat ?? '—'}<span className="unit">%</span></span></div>
            <div className="label">Massa grassa</div>
            <span className={`tag badge ${bfC.color}`}>{bfC.label}</span>
          </div>
          <div className="metric" style={{ '--accent': 'var(--green)' }}>
            <div><span className="value">{leanMass ?? '—'}<span className="unit">kg</span></span></div>
            <div className="label">Massa magra</div>
            <span className="tag badge green">FFM</span>
          </div>
        </div>
        <div className="callout" style={{ marginTop: 16 }}>
          <span className="i">{'\u2139\uFE0F'}</span>
          <span>BMI secondo OMS · BAI con formula di Bergman (fianchi/altezza<sup>1.5</sup>−18) · % grasso stimata con equazione di Deurenberg dal BMI. Per misure precise usa plicometria o BIA.</span>
        </div>
      </div>

      {/* ---------- METABOLISMO BASALE ---------- */}
      <div className="card">
        <div className="card-title"><span className="dot" /> Metabolismo basale (BMR)</div>
        <div className="card-sub">Energia consumata a riposo. Scegli la formula di calcolo.</div>

        <div className="segmented" style={{ marginBottom: 18, flexWrap: 'wrap' }}>
          <button className={formula === 'mifflin' ? 'on' : ''} onClick={() => setFormula('mifflin')}>Mifflin-St Jeor</button>
          <button className={formula === 'harris' ? 'on' : ''} onClick={() => setFormula('harris')}>Harris-Benedict</button>
          <button className={formula === 'katch' ? 'on' : ''} onClick={() => setFormula('katch')} disabled={!leanMass}>Katch-McArdle</button>
        </div>

        <div className="metrics">
          <div className="metric" style={{ '--accent': 'var(--orange)' }}>
            <div><span className="value">{fmt(bmr)}</span><span className="unit"> kcal</span></div>
            <div className="label">Metabolismo basale</div>
          </div>
          <div className="metric" style={{ '--accent': 'var(--blue)' }}>
            <div><span className="value">{fmt(calcBMR_Mifflin(p, h, a, sesso))}</span></div>
            <div className="label">Mifflin</div>
          </div>
          <div className="metric" style={{ '--accent': 'var(--yellow)' }}>
            <div><span className="value">{fmt(calcBMR_Harris(p, h, a, sesso))}</span></div>
            <div className="label">Harris</div>
          </div>
          <div className="metric" style={{ '--accent': 'var(--green)' }}>
            <div><span className="value">{leanMass ? fmt(calcBMR_Katch(leanMass)) : '—'}</span></div>
            <div className="label">Katch (FFM)</div>
          </div>
        </div>
        {formula === 'katch' && !leanMass && (
          <div className="callout" style={{ marginTop: 14 }}>
            <span className="i">{'\u26A0\uFE0F'}</span>
            <span>Katch-McArdle richiede la massa magra: inserisci età e dati corporei per stimarla.</span>
          </div>
        )}
      </div>

      {/* ---------- DISPENDIO CON LAF ---------- */}
      <div className="card">
        <div className="card-title"><span className="dot" /> Dispendio energetico — Metodo LAF</div>
        <div className="card-sub">TDEE = BMR × Livello di Attività Fisica (LAF/PAL).</div>

        <div className="field" style={{ marginBottom: 16 }}>
          <label>Livello di attività fisica</label>
          <select value={laf} onChange={e => setLaf(parseFloat(e.target.value))}>
            {LAF_LEVELS.map(l => (
              <option key={l.value} value={l.value}>
                {l.label} ({l.value}) — {l.desc}
              </option>
            ))}
          </select>
        </div>

        <div className="metrics" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="metric" style={{ '--accent': 'var(--orange)' }}>
            <div><span className="value">{fmt(tdeeLAF)}</span><span className="unit"> kcal</span></div>
            <div className="label">TDEE giornaliero (LAF)</div>
          </div>
          <div className="metric" style={{ '--accent': 'var(--blue)' }}>
            <div><span className="value">{fmt(tdeeLAF ? tdeeLAF - (bmr || 0) : null)}</span><span className="unit"> kcal</span></div>
            <div className="label">Quota da attività</div>
          </div>
        </div>
      </div>

      {/* ---------- DISPENDIO CON MET ---------- */}
      <div className="card">
        <div className="card-title"><span className="dot" /> Dispendio sportivo — Metodo MET</div>
        <div className="card-sub">Calcolo preciso per attività: kcal = MET × peso × ore.</div>

        {activities.map((act, i) => (
          <div className="act-row" key={i}>
            <div className="field">
              <label>Attività</label>
              <select
                value={act.name}
                onChange={e => {
                  const sel = MET_ACTIVITIES.find(m => m.name === e.target.value);
                  updateActivity(i, { name: sel.name, met: sel.met });
                }}
              >
                {MET_ACTIVITIES.map(m => <option key={m.name} value={m.name}>{m.name} ({m.met} MET)</option>)}
              </select>
            </div>
            <div className="field">
              <label>Min/sessione</label>
              <input type="number" inputMode="numeric" value={act.minuti} onChange={e => updateActivity(i, { minuti: parseInt(e.target.value) || 0 })} />
            </div>
            <div className="field">
              <label>Volte/sett.</label>
              <input type="number" inputMode="numeric" value={act.freq} onChange={e => updateActivity(i, { freq: parseInt(e.target.value) || 0 })} />
            </div>
            <button className="icon-btn" onClick={() => removeActivity(i)} title="Rimuovi" disabled={activities.length === 1}>{'\u2715'}</button>
          </div>
        ))}

        <button className="btn btn-ghost" style={{ marginTop: 12 }} onClick={addActivity}>
          {'\u002B'} Aggiungi attività
        </button>

        <div className="met-total">
          <div>
            <div className="lbl">Singola sessione (1ª attività)</div>
            <div className="num">{fmt(calcMET_kcal(activities[0].met, p, activities[0].minuti))} <span style={{ fontSize: 14, color: 'var(--grey-400)' }}>kcal</span></div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="lbl">Media giornaliera (tutte)</div>
            <div className="num">{fmt(met.daily)} <span style={{ fontSize: 14, color: 'var(--grey-400)' }}>kcal/die</span></div>
          </div>
        </div>
        <div className="callout" style={{ marginTop: 14 }}>
          <span className="i">{'\u{1F4CA}'}</span>
          <span>Totale settimanale da sport: <strong style={{ color: 'var(--orange-bright)' }}>{fmt(met.weekly)} kcal</strong>. Stima incrociata BMR×1.2 + sport: <strong style={{ color: 'var(--orange-bright)' }}>{fmt(tdeeFull)} kcal/die</strong>.</span>
        </div>
      </div>

      {/* ---------- OBIETTIVO E TARGET ---------- */}
      <div className="card">
        <div className="card-title"><span className="dot" /> Obiettivo & fabbisogno calorico</div>
        <div className="card-sub">Definisci l'obiettivo per ottenere calorie target e ripartizione dei macronutrienti.</div>

        <div className="field" style={{ marginBottom: 16 }}>
          <label>Obiettivo</label>
          <select value={goal} onChange={e => setGoal(e.target.value)}>
            {GOALS.map(g => <option key={g.value} value={g.value}>{g.label} — {g.desc}</option>)}
          </select>
        </div>

        <div className="metric" style={{ '--accent': 'var(--orange)', marginBottom: 16 }}>
          <div><span className="value">{fmt(targetKcal)}</span><span className="unit"> kcal/die</span></div>
          <div className="label">Calorie target — {goalObj?.label}</div>
        </div>

        {macros && targetKcal && (
          <>
            <div className="macro-bar">
              <div className="p" style={{ width: `${(macros.prot * 4 / targetKcal) * 100}%` }} />
              <div className="c" style={{ width: `${(macros.carb * 4 / targetKcal) * 100}%` }} />
              <div className="f" style={{ width: `${(macros.fat * 9 / targetKcal) * 100}%` }} />
            </div>
            <div className="macro-legend">
              <span><span className="sw" style={{ background: 'var(--blue)' }} /> Proteine <strong style={{ color: 'var(--white)', marginLeft: 4 }}>{macros.prot} g</strong></span>
              <span><span className="sw" style={{ background: 'var(--orange)' }} /> Carboidrati <strong style={{ color: 'var(--white)', marginLeft: 4 }}>{macros.carb} g</strong></span>
              <span><span className="sw" style={{ background: 'var(--yellow)' }} /> Grassi <strong style={{ color: 'var(--white)', marginLeft: 4 }}>{macros.fat} g</strong></span>
            </div>
          </>
        )}
      </div>
    </>
  );
}
