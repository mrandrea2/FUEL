// ============================================================
// FUEL — Database integratori (evidence-based)
// Evidenza: 1-5 stelle secondo letteratura (ISSN position stands).
// ============================================================

export const SUPPLEMENTS = [
  {
    name: 'Creatina Monoidrato',
    cat: 'Forza & Potenza',
    evidence: 5,
    desc: 'L\u2019integratore più studiato. Aumenta forza, potenza e massa muscolare migliorando la rigenerazione di ATP.',
    dose: '3-5 g/die costanti',
    timing: 'Indifferente, anche post-workout',
    sports: ['forza', 'potenza', 'team', 'sprint'],
    note: 'Non serve fase di carico. Sicura nel lungo periodo.',
  },
  {
    name: 'Proteine Whey',
    cat: 'Recupero',
    evidence: 5,
    desc: 'Fonte proteica rapida ad alto valore biologico, utile per raggiungere il fabbisogno proteico giornaliero e stimolare la sintesi proteica.',
    dose: '20-40 g per porzione',
    timing: 'Post-allenamento o tra i pasti',
    sports: ['forza', 'potenza', 'endurance', 'team'],
    note: 'Integratore, non sostituto dei pasti.',
  },
  {
    name: 'Caffeina',
    cat: 'Pre-workout',
    evidence: 5,
    desc: 'Ergogenico che riduce la percezione dello sforzo e migliora vigilanza, forza e prestazione di endurance.',
    dose: '3-6 mg/kg',
    timing: '30-60 min pre-gara',
    sports: ['endurance', 'team', 'sprint', 'potenza'],
    note: 'Attenzione alla sensibilità individuale e al sonno.',
  },
  {
    name: 'Beta-Alanina',
    cat: 'Endurance ad alta intensità',
    evidence: 4,
    desc: 'Aumenta la carnosina muscolare tamponando l\u2019acidità nello sforzo intenso da 1 a 4 minuti.',
    dose: '3-5 g/die',
    timing: 'Cronico, dosi frazionate',
    sports: ['sprint', 'team', 'potenza'],
    note: 'Può dare formicolio transitorio (parestesia).',
  },
  {
    name: 'Nitrati / Succo di barbabietola',
    cat: 'Endurance',
    evidence: 4,
    desc: 'Migliorano l\u2019efficienza dell\u2019ossigeno e la prestazione aerobica tramite aumento dell\u2019ossido nitrico.',
    dose: '300-600 mg nitrati',
    timing: '2-3 h pre-gara',
    sports: ['endurance', 'team'],
    note: 'Effetto più marcato in atleti non d\u2019élite.',
  },
  {
    name: 'Omega-3 (EPA/DHA)',
    cat: 'Salute & Recupero',
    evidence: 4,
    desc: 'Azione antinfiammatoria, supporto cardiovascolare e potenziale riduzione del danno muscolare.',
    dose: '1-3 g EPA+DHA/die',
    timing: 'Ai pasti',
    sports: ['forza', 'endurance', 'team', 'potenza'],
    note: 'Utile soprattutto con basso consumo di pesce.',
  },
  {
    name: 'Vitamina D3',
    cat: 'Salute',
    evidence: 4,
    desc: 'Coinvolta in forza muscolare, salute ossea e immunità. Carenza molto diffusa in inverno.',
    dose: '1000-2000 UI/die',
    timing: 'Ai pasti con grassi',
    sports: ['forza', 'endurance', 'team', 'potenza'],
    note: 'Idealmente dosare il valore ematico (25-OH-D).',
  },
  {
    name: 'Elettroliti & Sodio',
    cat: 'Idratazione',
    evidence: 4,
    desc: 'Mantengono equilibrio idro-salino e prevengono crampi nelle sessioni lunghe o in ambienti caldi.',
    dose: '300-700 mg sodio/h',
    timing: 'Durante lo sforzo prolungato',
    sports: ['endurance', 'team'],
    note: 'Personalizzare in base al sudore.',
  },
  {
    name: 'Carboidrati (gel/maltodestrine)',
    cat: 'Energia intra-workout',
    evidence: 5,
    desc: 'Riforniscono il glicogeno e mantengono la glicemia in sforzi superiori a 60-90 minuti.',
    dose: '30-90 g/h',
    timing: 'Durante la gara/allenamento lungo',
    sports: ['endurance', 'team'],
    note: 'Allenare l\u2019intestino alla tolleranza.',
  },
  {
    name: 'Magnesio',
    cat: 'Recupero & Sonno',
    evidence: 3,
    desc: 'Supporta funzione neuromuscolare e qualità del sonno; integrazione utile se l\u2019apporto è insufficiente.',
    dose: '200-400 mg/die',
    timing: 'Sera',
    sports: ['forza', 'endurance', 'team'],
    note: 'Forme citrato/bisglicinato meglio assorbite.',
  },
  {
    name: 'Citrullina Malato',
    cat: 'Pre-workout',
    evidence: 3,
    desc: 'Può migliorare il pump, la performance ad alte ripetizioni e ridurre l\u2019affaticamento.',
    dose: '6-8 g',
    timing: '40-60 min pre-workout',
    sports: ['forza', 'potenza'],
    note: 'Evidenza promettente ma eterogenea.',
  },
  {
    name: 'Bicarbonato di sodio',
    cat: 'Tampone',
    evidence: 4,
    desc: 'Tampone extracellulare per sforzi intensi da 1 a 7 minuti.',
    dose: '0.2-0.4 g/kg',
    timing: '60-150 min pre-gara',
    sports: ['sprint', 'potenza'],
    note: 'Rischio disturbi gastrointestinali: testare prima.',
  },
];

export const SUPP_SPORT_TYPES = [
  { value: 'forza', label: 'Forza / Bodybuilding' },
  { value: 'potenza', label: 'Potenza / Esplosività' },
  { value: 'sprint', label: 'Alta intensità / Sprint' },
  { value: 'endurance', label: 'Endurance / Resistenza' },
  { value: 'team', label: 'Sport di squadra' },
];

export function filterSupplements(sportType) {
  if (!sportType) return SUPPLEMENTS;
  return SUPPLEMENTS
    .filter(s => s.sports.includes(sportType))
    .sort((a, b) => b.evidence - a.evidence);
}
