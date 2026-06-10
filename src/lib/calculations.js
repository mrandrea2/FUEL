// ============================================================
// FUEL — Motore di calcolo nutrizionale e bioenergetico
// Tutte le formule sono validate in letteratura. Vedi note inline.
// ============================================================

// ---------- BMI ----------
// Indice di Massa Corporea = peso(kg) / altezza(m)^2 (OMS)
export function calcBMI(pesoKg, altezzaCm) {
  const m = altezzaCm / 100;
  if (!pesoKg || !m) return null;
  const bmi = pesoKg / (m * m);
  return Math.round(bmi * 10) / 10;
}

export function classBMI(bmi) {
  if (bmi == null) return { label: '—', color: 'blue' };
  if (bmi < 18.5) return { label: 'Sottopeso', color: 'yellow' };
  if (bmi < 25) return { label: 'Normopeso', color: 'green' };
  if (bmi < 30) return { label: 'Sovrappeso', color: 'yellow' };
  if (bmi < 35) return { label: 'Obesità I', color: 'red' };
  if (bmi < 40) return { label: 'Obesità II', color: 'red' };
  return { label: 'Obesità III', color: 'red' };
}

// ---------- Indice di Adiposità Corporea (BAI) ----------
// Bergman et al. 2011: BAI = (circonf. fianchi cm / altezza(m)^1.5) - 18
// Stima la % di massa grassa senza plicometro.
export function calcBAI(fianchiCm, altezzaCm) {
  const m = altezzaCm / 100;
  if (!fianchiCm || !m) return null;
  const bai = (fianchiCm / Math.pow(m, 1.5)) - 18;
  return Math.round(bai * 10) / 10;
}

// ---------- Stima % massa grassa (Deurenberg, da BMI) ----------
// Deurenberg 1991: %BF = 1.20*BMI + 0.23*età - 10.8*sesso - 5.4
// sesso: maschio=1, femmina=0
export function calcBodyFatDeurenberg(bmi, eta, sesso) {
  if (bmi == null || !eta) return null;
  const s = sesso === 'M' ? 1 : 0;
  const bf = 1.20 * bmi + 0.23 * eta - 10.8 * s - 5.4;
  return Math.round(Math.max(bf, 0) * 10) / 10;
}

export function classBodyFat(bf, sesso) {
  if (bf == null) return { label: '—', color: 'blue' };
  // Range indicativi ACE
  if (sesso === 'M') {
    if (bf < 6) return { label: 'Essenziale', color: 'blue' };
    if (bf < 14) return { label: 'Atletico', color: 'green' };
    if (bf < 18) return { label: 'Fitness', color: 'green' };
    if (bf < 25) return { label: 'Accettabile', color: 'yellow' };
    return { label: 'Elevato', color: 'red' };
  } else {
    if (bf < 14) return { label: 'Essenziale', color: 'blue' };
    if (bf < 21) return { label: 'Atletico', color: 'green' };
    if (bf < 25) return { label: 'Fitness', color: 'green' };
    if (bf < 32) return { label: 'Accettabile', color: 'yellow' };
    return { label: 'Elevato', color: 'red' };
  }
}

// ---------- Massa magra ----------
export function calcLeanMass(pesoKg, bodyFatPerc) {
  if (!pesoKg || bodyFatPerc == null) return null;
  return Math.round(pesoKg * (1 - bodyFatPerc / 100) * 10) / 10;
}

// ---------- Metabolismo Basale (BMR) ----------
// Mifflin-St Jeor (1990) — gold standard attuale
export function calcBMR_Mifflin(pesoKg, altezzaCm, eta, sesso) {
  if (!pesoKg || !altezzaCm || !eta) return null;
  const base = 10 * pesoKg + 6.25 * altezzaCm - 5 * eta;
  const bmr = sesso === 'M' ? base + 5 : base - 161;
  return Math.round(bmr);
}

// Harris-Benedict rivisto (Roza 1984)
export function calcBMR_Harris(pesoKg, altezzaCm, eta, sesso) {
  if (!pesoKg || !altezzaCm || !eta) return null;
  const bmr = sesso === 'M'
    ? 88.362 + 13.397 * pesoKg + 4.799 * altezzaCm - 5.677 * eta
    : 447.593 + 9.247 * pesoKg + 3.098 * altezzaCm - 4.330 * eta;
  return Math.round(bmr);
}

// Katch-McArdle (su massa magra) — il più preciso per atleti se nota la %BF
export function calcBMR_Katch(leanMassKg) {
  if (!leanMassKg) return null;
  return Math.round(370 + 21.6 * leanMassKg);
}

// ---------- Dispendio totale con LAF (Livello Attività Fisica / PAL) ----------
// TDEE = BMR * LAF.  Valori LAF coerenti con LARN / OMS-FAO.
export const LAF_LEVELS = [
  { value: 1.40, label: 'Sedentario', desc: 'Lavoro da seduto, nessun esercizio' },
  { value: 1.55, label: 'Leggermente attivo', desc: 'Esercizio leggero 1-3 gg/sett' },
  { value: 1.70, label: 'Moderatamente attivo', desc: 'Esercizio moderato 3-5 gg/sett' },
  { value: 1.85, label: 'Molto attivo', desc: 'Allenamento intenso 6-7 gg/sett' },
  { value: 2.10, label: 'Estremamente attivo', desc: 'Atleta / doppia seduta giornaliera' },
];

export function calcTDEE_LAF(bmr, laf) {
  if (!bmr || !laf) return null;
  return Math.round(bmr * laf);
}

// ---------- Dispendio da attività sportiva con MET ----------
// kcal = MET * peso(kg) * ore.  Valori dal Compendium of Physical Activities (2011).
export const MET_ACTIVITIES = [
  { name: 'Pallavolo (agonistica)', met: 8.0 },
  { name: 'Pallavolo (ricreativa)', met: 4.0 },
  { name: 'Tennis (singolo)', met: 8.0 },
  { name: 'Tennis (doppio)', met: 6.0 },
  { name: 'Padel / Pickleball', met: 6.5 },
  { name: 'Calcio (partita)', met: 10.0 },
  { name: 'Calcio (allenamento)', met: 7.0 },
  { name: 'Basket (partita)', met: 8.0 },
  { name: 'Corsa 8 km/h', met: 8.3 },
  { name: 'Corsa 10 km/h', met: 9.8 },
  { name: 'Corsa 12 km/h', met: 11.5 },
  { name: 'Corsa 14 km/h', met: 13.5 },
  { name: 'Camminata veloce 6 km/h', met: 5.0 },
  { name: 'Ciclismo 16-19 km/h', met: 6.8 },
  { name: 'Ciclismo 19-22 km/h', met: 8.0 },
  { name: 'Ciclismo 22-25 km/h', met: 10.0 },
  { name: 'Spinning', met: 8.5 },
  { name: 'Nuoto (moderato)', met: 6.0 },
  { name: 'Nuoto (vigoroso)', met: 9.8 },
  { name: 'Pesi (vigoroso)', met: 6.0 },
  { name: 'Pesi (moderato)', met: 3.5 },
  { name: 'CrossFit / HIIT', met: 8.0 },
  { name: 'Functional training', met: 6.0 },
  { name: 'Yoga', met: 3.0 },
  { name: 'Pilates', met: 3.0 },
  { name: 'Boxe / sparring', met: 9.0 },
  { name: 'Arti marziali', met: 10.0 },
  { name: 'Sci di fondo', met: 9.0 },
  { name: 'Sci alpino', met: 6.0 },
  { name: 'Canottaggio (vigoroso)', met: 8.5 },
  { name: 'Rugby', met: 8.3 },
  { name: 'Atletica leggera', met: 10.0 },
  { name: 'Danza / aerobica', met: 7.3 },
];

// kcal per singola sessione
export function calcMET_kcal(met, pesoKg, minuti) {
  if (!met || !pesoKg || !minuti) return 0;
  return Math.round(met * pesoKg * (minuti / 60));
}

// Media giornaliera dalle attività settimanali
export function calcMET_dailyAvg(activities, pesoKg) {
  const weekly = activities.reduce((sum, a) => {
    return sum + calcMET_kcal(a.met, pesoKg, a.minuti) * (a.freq || 0);
  }, 0);
  return { weekly: Math.round(weekly), daily: Math.round(weekly / 7) };
}

// ---------- Obiettivi calorici ----------
export const GOALS = [
  { value: 'cut', label: 'Dimagrimento', adj: -0.18, desc: 'Deficit ~18%' },
  { value: 'recomp', label: 'Ricomposizione', adj: -0.08, desc: 'Lieve deficit ~8%' },
  { value: 'maintain', label: 'Mantenimento', adj: 0, desc: 'Isocalorica' },
  { value: 'lean', label: 'Massa pulita', adj: 0.10, desc: 'Surplus ~10%' },
  { value: 'bulk', label: 'Massa', adj: 0.18, desc: 'Surplus ~18%' },
];

export function calcTarget(tdee, goalValue) {
  const g = GOALS.find(x => x.value === goalValue);
  if (!tdee || !g) return tdee;
  return Math.round(tdee * (1 + g.adj));
}

// ---------- Ripartizione macro (g) ----------
// Proteine in g/kg in base all'obiettivo; grassi ~25-30% kcal; resto carbo.
export function calcMacros(kcal, pesoKg, goalValue) {
  if (!kcal || !pesoKg) return null;
  const protPerKg = goalValue === 'cut' ? 2.2
    : goalValue === 'recomp' ? 2.1
    : goalValue === 'maintain' ? 1.8
    : 1.7;
  const prot = Math.round(protPerKg * pesoKg);
  const fatKcal = kcal * (goalValue === 'cut' ? 0.25 : 0.28);
  const fat = Math.round(fatKcal / 9);
  const carbKcal = kcal - (prot * 4) - (fat * 9);
  const carb = Math.round(Math.max(carbKcal, 0) / 4);
  return { prot, carb, fat, kcal };
}

// Numero a stringa con separatore migliaia
export function fmt(n) {
  if (n == null || isNaN(n)) return '—';
  return n.toLocaleString('it-IT');
}
