import { useState, useRef, useEffect } from 'react';
import { askClaude, profileContext } from '../lib/api.js';

const SUGGESTIONS = [
  'Cosa mangio prima di una partita?',
  'Come gestisco i carboidrati nei giorni di riposo?',
  'Spuntino post-allenamento ideale?',
  'Come ridurre la massa grassa senza perdere forza?',
  'Idratazione per una gara lunga?',
];

function systemPrompt(profile) {
  return `Sei l'assistente nutrizionale di FUEL — Sports Nutrition Lab di Andrea Bertelli (preparatore fisico, biologo-nutrizionista con specializzazione PNEI).
Rispondi SEMPRE in italiano, con tono professionale, pratico e incoraggiante.
Sei esperto di nutrizione sportiva, fisiologia dell'esercizio, timing dei nutrienti e integrazione evidence-based.

Profilo dell'atleta (usalo per personalizzare le risposte): ${profileContext(profile)}

Linee guida:
- Dai consigli concreti, applicabili, basati su evidenze scientifiche.
- Usa esempi pratici di alimenti e porzioni quando utile.
- Sii conciso ma completo (massimo ~200 parole salvo richieste di approfondimento).
- Per **enfatizzare** un concetto chiave usa il grassetto markdown.
- Non fornire diagnosi mediche. Per condizioni cliniche o piani molto specifici, suggerisci una consulenza professionale con Andrea.
- Non incoraggiare comportamenti alimentari restrittivi o non sani.`;
}

export default function Advisor({ profile, ready }) {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Ciao! Sono il tuo consulente di nutrizione sportiva. Chiedimi pure di alimentazione, timing dei pasti, recupero o integrazione. Se hai compilato i calcolatori, terrò conto del tuo profilo. \u{1F4AA}' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const chatRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, loading]);

  const send = async (text) => {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    setError('');
    const next = [...messages, { role: 'user', content }];
    setMessages(next);
    setInput('');
    setLoading(true);
    try {
      const apiMessages = next.filter(m => m.role !== 'system').map(m => ({ role: m.role, content: m.content }));
      const reply = await askClaude({
        system: systemPrompt(profile),
        messages: apiMessages,
        maxTokens: 1200,
      });
      setMessages([...next, { role: 'assistant', content: reply || 'Non ho ricevuto risposta, riprova.' }]);
    } catch (e) {
      setError(e.message);
      setMessages(messages); // ripristina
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
    <div className="card">
      <div className="card-title"><span className="dot" /> Consigli IA</div>
      <div className="card-sub">
        Consulente di nutrizione sportiva personalizzato sul tuo profilo.
        {!ready && ' Compila i Calcolatori per consigli su misura.'}
      </div>

      <div className="suggestions">
        {SUGGESTIONS.map(s => (
          <button key={s} className="chip" onClick={() => send(s)} disabled={loading}>{s}</button>
        ))}
      </div>

      <div className="chat" ref={chatRef}>
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role === 'user' ? 'user' : 'bot'}`}>
            <div className="av">{m.role === 'user' ? 'TU' : 'F'}</div>
            <div className="bubble">{fmt(m.content)}</div>
          </div>
        ))}
        {loading && (
          <div className="msg bot">
            <div className="av">F</div>
            <div className="bubble"><div className="typing"><span /><span /><span /></div></div>
          </div>
        )}
      </div>

      {error && <div className="callout" style={{ marginTop: 14, borderColor: 'var(--red)' }}><span className="i" style={{ color: 'var(--red)' }}>{'\u26A0\uFE0F'}</span><span>{error}</span></div>}

      <div className="chat-input">
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
          placeholder="Scrivi la tua domanda..."
          rows={1}
        />
        <button className="btn" onClick={() => send()} disabled={loading || !input.trim()}>
          {loading ? <div className="spinner" /> : 'Invia'}
        </button>
      </div>
    </div>
  );
}
