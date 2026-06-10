import { useState, useMemo } from 'react';
import Calculators from './components/Calculators.jsx';
import Advisor from './components/Advisor.jsx';
import DietGenerator from './components/DietGenerator.jsx';
import Supplements from './components/Supplements.jsx';

const VERSION = 'v1.0.0';
const CALENDLY = 'https://calendly.com/humanperformancelab-app/30min';
const EMAIL = 'humanperformancelab.app@gmail.com';

const TABS = [
  { id: 'calc', label: 'Calcolatori', ico: '\u{1F9EE}' },
  { id: 'diet', label: 'Genera dieta', ico: '\u{1F37D}\uFE0F' },
  { id: 'supp', label: 'Integratori', ico: '\u{1F48A}' },
  { id: 'ai', label: 'Consigli IA', ico: '\u{1F4A1}' },
];

export default function App() {
  const [tab, setTab] = useState('calc');

  // Profilo condiviso fra tutte le sezioni
  const [profile, setProfile] = useState({
    sesso: 'M', eta: '', peso: '', altezza: '',
    bmi: null, bodyFat: null, leanMass: null,
    bmr: null, tdee: null, metDaily: null,
    goalValue: 'maintain', goalLabel: 'Mantenimento', targetKcal: null,
    macros: null,
  });

  const ready = useMemo(
    () => profile.bmr != null && profile.tdee != null,
    [profile]
  );

  return (
    <div className="app">
      <header className="header">
        <div className="container header-inner">
          <div className="brand">
            <div className="brand-mark">F</div>
            <div className="brand-text">
              <h1>FUEL</h1>
              <span>Sports Nutrition Lab</span>
            </div>
          </div>
          <a className="header-cta" href={CALENDLY} target="_blank" rel="noreferrer">
            <span>{'\u{1F4C5}'}</span> Prenota consulenza
          </a>
        </div>
      </header>

      <main className="container" style={{ flex: 1 }}>
        <section className="hero">
          <span className="eyebrow">by Human Performance Lab</span>
          <h2>Nutri la tua <em>performance.</em></h2>
          <p>
            Calcola BMI, adiposità, metabolismo basale e dispendio energetico (LAF e MET),
            genera la tua dieta sportiva e ricevi consigli su alimentazione e integratori
            potenziati dall'intelligenza artificiale.
          </p>
        </section>

        <nav className="tabs">
          {TABS.map(t => (
            <button
              key={t.id}
              className={`tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <span className="ico">{t.ico}</span>{t.label}
            </button>
          ))}
        </nav>

        <div>
          <div style={{ display: tab === 'calc' ? 'block' : 'none' }} className={tab === 'calc' ? 'fade' : ''}>
            <Calculators profile={profile} setProfile={setProfile} />
          </div>
          <div style={{ display: tab === 'diet' ? 'block' : 'none' }} className={tab === 'diet' ? 'fade' : ''}>
            <DietGenerator profile={profile} ready={ready} goTo={setTab} />
          </div>
          <div style={{ display: tab === 'supp' ? 'block' : 'none' }} className={tab === 'supp' ? 'fade' : ''}>
            <Supplements profile={profile} />
          </div>
          <div style={{ display: tab === 'ai' ? 'block' : 'none' }} className={tab === 'ai' ? 'fade' : ''}>
            <Advisor profile={profile} ready={ready} />
          </div>
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          <div className="footer-inner">
            <div>
              <strong style={{ color: 'var(--white)' }}>Andrea Bertelli</strong> — Preparatore fisico
              <br />
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a> · <a href={CALENDLY} target="_blank" rel="noreferrer">Prenota una consulenza</a>
            </div>
            <div className="ver">FUEL {VERSION}</div>
          </div>
          <p className="disclaimer">
            FUEL è uno strumento informativo ed educativo a supporto della pratica sportiva.
            I calcoli forniscono stime e non sostituiscono la valutazione di un medico o di un
            biologo-nutrizionista. Le indicazioni su dieta e integratori non costituiscono
            prescrizione medica. Per piani personalizzati prenota una consulenza professionale.
          </p>
        </div>
      </footer>
    </div>
  );
}
