// Twin Harbor — level definitions and the catalogue of differences.
// Coordinates live in scene space: 1000 wide, 760 tall, origin top-left.
// Each difference names the spot a player must click (x, y, radius r) and
// the scene painter reads the same id to alter the right-hand picture.

export const SCENE_W = 1000;
export const SCENE_H = 760;

export const DIFFERENCES = [
  { id: 'moon',        x: 848, y: 108, r: 58, label: 'The moon lost a bite' },
  { id: 'star',        x: 612, y:  84, r: 44, label: 'A bright star went out' },
  { id: 'gull',        x: 512, y: 158, r: 50, label: 'One gull flew away' },
  { id: 'lantern',     x: 385, y: 237, r: 46, label: 'A lantern changed colour' },
  { id: 'smoke',       x: 252, y: 288, r: 54, label: 'The chimney smoke thinned' },
  { id: 'lighthouse',  x: 148, y: 356, r: 62, label: 'The lighthouse bands changed' },
  { id: 'clock',       x: 706, y: 378, r: 50, label: 'The tower clock tells another time' },
  { id: 'flag',        x: 638, y: 456, r: 46, label: 'The mast flag changed shape' },
  { id: 'window',      x: 301, y: 420, r: 46, label: 'A window went dark' },
  { id: 'sign',        x: 478, y: 472, r: 50, label: 'The shop sign lost its fish' },
  { id: 'umbrella',    x: 824, y: 466, r: 58, label: 'The market umbrella changed stripes' },
  { id: 'sail',        x: 646, y: 528, r: 58, label: 'The sail emblem changed' },
  { id: 'flowers',     x: 362, y: 614, r: 52, label: 'The flower pot changed blooms' },
  { id: 'cat',         x: 762, y: 648, r: 54, label: 'The dock cat slipped away' },
  { id: 'reflection',  x: 505, y: 646, r: 52, label: 'A lantern reflection vanished' },
];

export const LEVELS = [
  {
    name: 'First Light',
    time: 150,
    palette: 'dusk',
    clutter: 0,
    diffs: ['moon', 'lighthouse', 'window', 'sail', 'cat', 'umbrella', 'lantern'],
  },
  {
    name: 'Lantern Hour',
    time: 180,
    palette: 'evening',
    clutter: 1,
    diffs: ['moon', 'star', 'gull', 'smoke', 'clock', 'flag', 'sign', 'flowers', 'cat', 'reflection'],
  },
  {
    name: 'Midnight Tide',
    time: 210,
    palette: 'night',
    clutter: 2,
    diffs: ['star', 'gull', 'lantern', 'smoke', 'lighthouse', 'clock', 'flag',
            'window', 'sign', 'umbrella', 'sail', 'flowers', 'reflection'],
  },
];

export function differenceById(id) {
  return DIFFERENCES.find((d) => d.id === id);
}
