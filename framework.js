// The enneagram framework: generic, safe to share.
window.OCT_FRAME = {
  // Relative length of the nine intervals (9→1, 1→2 … 8→9). Even for now; change to stretch or squeeze steps.
  spacing: [1, 1, 1, 1, 1, 1, 1, 1, 1],

  // How many laps an octave is drawn in full. Later laps run on as faint background.
  maxLaps: 3,

  // Wheel positions, using the transformational-journey labels (QSSG / Hodgson ESM 2).
  points: [
    { p: 9, name: '(Re)cognition', threshold: 'Threshold 1: Awareness · identity' },
    { p: 1, name: 'Articulation' },
    { p: 2, name: 'Design' },
    { p: 3, name: 'Commitment', threshold: 'Threshold 2: Commitment · relationship' },
    { p: 4, name: 'Engagement' },
    { p: 5, name: 'Struggle' },
    { p: 6, name: 'Fulfilment', threshold: 'Threshold 3: Fulfilment · information' },
    { p: 7, name: 'Consolidation' },
    { p: 8, name: 'Capability' }
  ],

  // Steps of one octave, counted from where it enters (ESM 2, Steps of Transformation).
  notes: ['doh', 're', 'mi', 'shock', 'fah', 'sol', 'shock', 'la', 'si', 'doh!'],
  noteInfo: {
    'doh':   { q: 'The seed: idea, vision, intention', s: 'hope, opening' },
    're':    { q: 'Kickstart: planning, preparation, gathering resources', s: 'mulling it over, leaving the shore' },
    'mi':    { q: 'Engagement: working it out, reconciling priorities', s: 'commitment, in for a penny' },
    'shock': { q: 'Hazard: an opening where another process can enter', s: 'help from outside' },
    'fah':   { q: 'Taking shape: confirming the plan, adapting to imperfections', s: 'dedication, moving it along' },
    'sol':   { q: 'Point of no return: confronting the stark reality, the fire of transformation', s: 'doubt, the dark night' },
    'la':    { q: 'Rediscovering the path: potential manifesting, acceleration', s: 'diligence, flow, confidence' },
    'si':    { q: 'Fulfilling: achievement tested, letting go', s: 'satisfaction, ease' },
    'doh!':  { q: 'Completion: embodiment, release for a new octave', s: 'fulfilment' }
  }
};
