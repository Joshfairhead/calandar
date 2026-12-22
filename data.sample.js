// Made-up sample data, so the app runs out of the box.
// Put your own in data.local.js (git-ignored), or load a JSON file from the app.
window.OCT_SAMPLE = {
  base: '2027-01-01', // the date at point 9 when the first octave enters

  // Hodgson's triple process (E-Systems session 3): A runs, B enters at the first hazard, C at the second.
  // Colours follow Hodgson's three-octave template: 1st red, 2nd blue, 3rd green.
  octaves: [
    { id: 'a', name: 'Main project',    role: 'A · the main process',            k0: 0, color: '#e5533d', horizon: 'H1', hz: 'The established pattern, completing' },
    { id: 'b', name: 'Second process',  role: 'B · enters at the first hazard',  k0: 3, color: '#5b9cf0', horizon: 'H2', hz: 'The transition' },
    { id: 'c', name: 'Third process',   role: 'C · enters at the second hazard', k0: 6, color: '#4cc07f', horizon: 'H3', hz: 'The emerging pattern' }
  ],

  // Dated events to show on every view. `end` makes a range; `est: true` marks a guess.
  anchors: [
    { d: '2027-01-01', label: 'Project starts' },
    { d: '2027-03-20', label: 'Spring equinox' },
    { d: '2027-05-10', label: 'Workshop', est: true },
    { d: '2027-06-21', label: 'Summer solstice' },
    { d: '2027-09-01', end: '2027-10-15', label: 'Busy season' },
    { d: '2027-12-21', label: 'Winter solstice' }
  ]
};
