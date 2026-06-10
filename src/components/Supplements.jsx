import { useState } from 'react';
import { SUPP_SPORT_TYPES, filterSupplements } from '../lib/supplements.js';
import { askClaude, profileContext } from '../lib/api.js';

function Stars({ n }) {
  return (
    <span className="evidence" title={`Evidenza ${n}/5`}>
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} className={`star ${i <= n ? '' : 'off'}`}>{'\u2605'}</span>
      ))}
    </span>
  );
}

function suppSystem(profile) {
  return `Sei un esperto di integrazione sportiva evidence-based (metodo di Andrea Bertelli, Human Performance Lab, specializzazione PNEI).
Rispondi in ITALIANO con un protocollo di integrazione pratico e prudente, basato su evidenze (ISSN).
Profilo atleta: ${profileContext(profile)}

Struttura la risposta così:
1. Una frase introduttiva.
2. Elenco di 3-5 integratori consigliati: per ognuno **nome**, dose, timing e motivo in una riga.
3. Una nota di sicurezza finale.
Usa il grassetto markdown per i nomi. Massimo ~220 parole. Ricorda che gli integratori non sostituiscono una dieta corretta e che è bene consultare un professionista.`;
}

export default function Supplements({ profile }) {
  const [sport, setSport] = useState('');
  const [obiettivo, setObiettivo] = useState('');
  const [protocol, setProtocol] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const list = filterSupplements(sport);

  const generate = async () => {
    setError(''); setLoading(true); setProtocol('');
    const sportLabel = SUPP_SPORT_TYPES.find(s => s.value === sport)?.label || 'sport generico';
    const prompt = `Disciplina/tipologia: ${sportLabel}.
${obiettivo ? `Obiettivo specifico: ${obiettivo}.` : ''}
Proponi un protocollo di integrazione personalizzato.`;
    try {
      const text = await askClaude({
        system: suppSystem(profile),
        messages: [{ role: 'user', content: prompt }],
        maxTokens: 1200,
      });
      setProtocol(text);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const fmt = (txt) => txt.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**')
      ? <strong key={i}>{part.slice(2, -2)}</strong>
      : <span key={i}>{part}</span>
  );

  return (
    <>
      <div className="card">
        <div className="card-title"><span className="dot" /> Protocollo integratori IA</div>
        <div className="card-sub">Ricevi un protocollo personalizzato su disciplina e obiettivo.</div>

        <div className="grid grid-2" style={{ marginBottom: 16 }}>
          <div className="field">
            <label>Disciplina / tipologia</label>
            <select value={sport} onChange={e => setSport(e.target.value)}>
              <option value="">Tutte</option>
              {SUPP_SPORT_TYPES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Obiettivo specifico</label>
            <input value={obiettivo} onChange={e => setObiettivo(e.target.value)} placeholder="es. più energia in gara, recupero..." />
          </div>
        </div>

        <button className="btn btn-block" onClick={generate} disabled={loading}>
          {loading ? <><div className="spinner" /> Elaborazione...</> : <>{'\u{1F48A}'} Genera protocollo personalizzato</>}
        </button>

        {error && <div className="callout" style={{ marginTop: 14, borderColor: 'var(--red)' }}><span className="i" style={{ color: 'var(--red)' }}>{'\u26A0\uFE0F'}</span><span>{error}</span></div>}

        {protocol && (
          <div className="callout fade" style={{ marginTop: 16, alignItems: 'flex-start' }}>
            <span className="i">{'\u{1F9EA}'}</span>
            <span style={{ lineHeight: 1.6 }}>{fmt(protocol)}</span>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-title"><span className="dot" /> Libreria integratori</div>
        <div className="card-sub">
          {sport ? `Filtrati per: ${SUPP_SPORT_TYPES.find(s => s.value === sport)?.label}` : 'Tutti gli integratori, ordinati per categoria.'}
          {' '}Le stelle indicano il livello di evidenza scientifica.
        </div>

        <div className="supp-grid">
          {list.map(s => (
            <div className="supp" key={s.name}>
              <div className="supp-top">
                <h4>{s.name}</h4>
                <Stars n={s.evidence} />
              </div>
              <span className="badge orange" style={{ marginBottom: 10, display: 'inline-block' }}>{s.cat}</span>
              <p className="desc">{s.desc}</p>
              <div className="row"><b>Dose</b><span>{s.dose}</span></div>
              <div className="row"><b>Timing</b><span>{s.timing}</span></div>
              <div className="row"><b>Nota</b><span>{s.note}</span></div>
            </div>
          ))}
        </div>

        <div className="callout" style={{ marginTop: 18 }}>
          <span className="i">{'\u2139\uFE0F'}</span>
          <span>Gli integratori sono un complemento, non un sostituto, di una dieta adeguata. Prima dell'uso, soprattutto in presenza di patologie o terapie, consulta un medico o un biologo-nutrizionista.</span>
        </div>
      </div>
    </>
  );
}
