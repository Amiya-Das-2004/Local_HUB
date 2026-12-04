/**
 * 03_Notes/M_Three_View/05_Three_Tutorial.js
 * The "Learn three.js" note: beginner lessons, each a short text and a 3D view block to Run,
 * from a first cube to bending, torsion, shear and grains. OpenThreeTutorialNote() opens it,
 * adding it to the notes the first time (it is then an ordinary note: edit or delete it freely).
 */

import { NotesState, SaveNotesState } from '../00_State.js';

export const THREE_TUTORIAL_SLUG = 'learn-three-js';
export const THREE_TUTORIAL_TITLE = 'Learn three.js';

// Lesson text: raw (LaTeX backslashes stay), and \` gives a plain backtick for `code`.
const threeTx = (strings, ...values) => String.raw(strings, ...values).replace(/\\`/g, '`');

const THREE_LESSONS = [
  {
    title: '1. Your first object',
    text: threeTx`Everything you see is an **object** = a **shape** (geometry) + a **look** (material). Make one, then \`scene.add(...)\` it — nothing appears until it is in the scene.

- \`new THREE.BoxGeometry(2, 1, 1)\` — a box: 2 long ($x$), 1 high ($y$), 1 deep ($z$)
- \`new THREE.MeshStandardMaterial({ color: 'orange' })\` — a surface that reacts to light
- \`AxesHelper\` draws the axes: $x$ red, $y$ green, $z$ blue

Press **Run**, then drag to turn, scroll to zoom, right-drag to move. Click the block to change the code (try other numbers or colours) and press Run again.`,
    height: 320,
    code: String.raw`// Every object = a shape (geometry) + a look (material).
const shape = new THREE.BoxGeometry(2, 1, 1);                     // 2 long (x), 1 high (y), 1 deep (z)
const look  = new THREE.MeshStandardMaterial({ color: 'orange' });
const box   = new THREE.Mesh(shape, look);
scene.add(box);                                                    // nothing shows until it is added

scene.add(new THREE.AxesHelper(2));                                // x = red, y = green, z = blue
`
  },
  {
    title: '2. Shapes, position, rotation and size',
    text: threeTx`three.js has many ready shapes: \`SphereGeometry\`, \`CylinderGeometry\`, \`ConeGeometry\`, \`TorusGeometry\`, \`PlaneGeometry\`, …

Every object has three settings you will use all the time:
- \`obj.position.set(x, y, z)\` — move it
- \`obj.rotation.x = angle\` — turn it; angles are in **radians** ($\pi/2 = 90^\circ$)
- \`obj.scale.set(sx, sy, sz)\` — stretch it

\`camera.position.set(x, y, z)\` says where the eye stands; it always looks at the centre of the controls (\`controls.target\`, normally the origin).`,
    height: 340,
    code: String.raw`const look = (color) => new THREE.MeshStandardMaterial({ color });

const ball = new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 16), look('tomato'));            // radius, detail around, detail up
ball.position.set(-3, 0, 0);                                                                     // move: x, y, z

const can = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.5, 32), look('seagreen'));    // top radius, bottom radius, height
can.position.set(-1, 0, 0);

const cone = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.5, 32), look('gold'));                 // radius, height
cone.position.set(1, 0, 0);

const ring = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.2, 16, 48), look('royalblue'));      // ring radius, tube radius
ring.position.set(3, 0, 0);
ring.rotation.x = Math.PI / 2;                                                                   // turn 90° about x

const floor = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), look('lightgray'));
floor.position.set(0, -1.2, 0);
floor.scale.set(9, 0.1, 3);                                                                      // stretch: 9× in x, 0.1× in y, 3× in z

scene.add(ball, can, cone, ring, floor);
camera.position.set(0, 4, 9);                                                                    // where the eye stands
`
  },
  {
    title: '3. Colours, materials and light',
    text: threeTx`The **material** decides how a surface looks:
- \`MeshBasicMaterial\` — flat colour, ignores light (good for labels and lines)
- \`MeshStandardMaterial\` — realistic: \`roughness\` (0 shiny … 1 matt) and \`metalness\` (0 … 1)
- \`transparent: true, opacity: 0.4\` — see-through; \`wireframe: true\` — only the triangle edges

Colours can be names (\`'crimson'\`), \`'#ff8800'\` or \`0xff8800\`.

The app already added two lights, called \`lights\`: a soft light from everywhere and one "sun". Without light, standard materials look black. You can add more, e.g. a coloured \`PointLight\` (a lamp), or remove the default ones with \`scene.remove(lights)\`.`,
    height: 340,
    code: String.raw`// The same ball with four different materials
const ballShape = new THREE.SphereGeometry(0.8, 48, 24);
const materials = [
  new THREE.MeshBasicMaterial({ color: 'crimson' }),                                       // flat colour, no light
  new THREE.MeshStandardMaterial({ color: 'crimson', roughness: 0.9 }),                     // matt
  new THREE.MeshStandardMaterial({ color: 'crimson', roughness: 0.25, metalness: 0.8 }),    // shiny metal
  new THREE.MeshStandardMaterial({ color: 'crimson', transparent: true, opacity: 0.4 })     // see-through
];
materials.forEach((m, i) => {
  const ball = new THREE.Mesh(ballShape, m);
  ball.position.x = (i - 1.5) * 2;
  scene.add(ball);
});

// Wire frame: only the edges of the triangles the shape is made of
const wire = new THREE.Mesh(ballShape, new THREE.MeshBasicMaterial({ color: 'black', wireframe: true }));
wire.position.y = 2;
scene.add(wire);

// A blue lamp: colour, strength
const lamp = new THREE.PointLight('deepskyblue', 15);
lamp.position.set(0, 1.5, 2);
scene.add(lamp);

scene.background = new THREE.Color('#fdf6e3');   // background colour of the picture
camera.position.set(0, 2, 8);
`
  },
  {
    title: '4. Diagrams: arrows, lines, grids and labels',
    text: threeTx`For mechanics sketches you need forces and supports:
- \`new THREE.ArrowHelper(direction, start, length, colour)\` — an arrow; \`direction\` has length 1, e.g. \`new THREE.Vector3(0, -1, 0)\` points down
- \`new THREE.Line(new THREE.BufferGeometry().setFromPoints([p1, p2, …]), material)\` — a line through points
- \`new THREE.GridHelper(size, squares)\` — a floor grid

Text in 3D is a small picture (a **sprite**) drawn on a canvas; the \`label\` function below makes one. Write it once and copy it into any block.`,
    height: 360,
    code: String.raw`// A simply supported beam with a point load P in the middle
const steel = new THREE.MeshStandardMaterial({ color: '#94a3b8' });
const dark  = new THREE.MeshStandardMaterial({ color: '#475569' });

const beam = new THREE.Mesh(new THREE.BoxGeometry(6, 0.4, 0.6), steel);
scene.add(beam);

// Supports: a pin (cone) on the left, a roller (cylinder) on the right
const pin = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.5, 4), dark);
pin.position.set(-3, -0.45, 0);
const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.6, 24), dark);
roller.rotation.x = Math.PI / 2;
roller.position.set(3, -0.42, 0);
scene.add(pin, roller);

// Forces: arrow = direction (length 1), start point, length, colour, head length, head width
const down = new THREE.Vector3(0, -1, 0), up = new THREE.Vector3(0, 1, 0);
scene.add(new THREE.ArrowHelper(down, new THREE.Vector3(0, 1.8, 0), 1.6, 'crimson', 0.35, 0.2));
scene.add(new THREE.ArrowHelper(up, new THREE.Vector3(-3, -1.9, 0), 1.0, 'seagreen', 0.25, 0.15));
scene.add(new THREE.ArrowHelper(up, new THREE.Vector3(3, -1.9, 0), 1.0, 'seagreen', 0.25, 0.15));

// Dashed centre line through two points
const axis = new THREE.Line(
  new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-3.6, 0, 0.31), new THREE.Vector3(3.6, 0, 0.31)]),
  new THREE.LineDashedMaterial({ color: 'black', dashSize: 0.2, gapSize: 0.1 })
);
axis.computeLineDistances();   // needed for dashes
scene.add(axis);

const grid = new THREE.GridHelper(10, 10, '#cbd5e1', '#e2e8f0');
grid.position.y = -2.1;
scene.add(grid);

// Text label: draw the text on a small canvas and show it as a sprite (always faces the eye)
function label(text, x, y, z, size = 0.5, color = '#111827') {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  g.font = 'bold 72px serif';
  g.fillStyle = color;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 128, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex }));
  s.position.set(x, y, z);
  s.scale.set(size * 2, size, 1);
  scene.add(s);
}
label('P', 0.45, 1.5, 0);
label('P/2', -3.6, -1.6, 0, 0.4);
label('P/2', 3.6, -1.6, 0, 0.4);

camera.position.set(0, 1, 9);
`
  },
  {
    title: '5. Sliders and check boxes',
    text: threeTx`Small controls appear in the top-left corner of the view (they are not part of the snapshot picture):
- \`ui.slider('Name', { min, max, step, value }, v => { … })\` — runs your function with the new value every time you move it (and once at the start)
- \`ui.checkbox('Name', false, on => { … })\`
- \`ui.button('Name', () => { … })\`
- \`ui.text('…')\` — a line of text; change it later with \`.textContent = '…'\`

Changing a property of an object (\`box.scale.x\`, \`box.material.color\`, …) is enough — the picture redraws by itself.`,
    height: 340,
    code: String.raw`const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 'teal' }));
scene.add(box);

ui.slider('Length', { min: 0.5, max: 4, step: 0.1, value: 1 }, v => { box.scale.x = v; });
ui.slider('Turn (degrees)', { min: 0, max: 360, step: 1, value: 0 }, deg => { box.rotation.y = deg * Math.PI / 180; });
ui.checkbox('Wire frame', false, on => { box.material.wireframe = on; });
ui.checkbox('Camera turns by itself', false, on => { controls.autoRotate = on; });

const info = ui.text('');
ui.slider('Colour', { min: 0, max: 1, step: 0.01, value: 0.5 }, h => {
  box.material.color.setHSL(h, 0.6, 0.5);
  info.textContent = 'colour #' + box.material.color.getHexString();
});
`
  },
  {
    title: '6. Movement: a mass on a spring',
    text: threeTx`\`onFrame((t, dt) => { … })\` runs your function about 60 times a second: \`t\` is the time in seconds since Run, \`dt\` the time since the last frame. Change positions inside it to animate.

Here a mass vibrates as $x(t) = A\cos(\omega t)$. The spring is a line through points on a helix, rebuilt every frame between the wall and the mass.`,
    height: 300,
    code: String.raw`const wall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2, 2), new THREE.MeshStandardMaterial({ color: '#64748b' }));
wall.position.x = -3;
const mass = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 'orange' }));
scene.add(wall, mass);

const spring = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#111827' }));
scene.add(spring);

// Points on a helix from x0 to x1
function springPoints(x0, x1, turns = 12, radius = 0.3) {
  const pts = [];
  for (let i = 0; i <= 300; i++) {
    const s = i / 300, angle = s * turns * 2 * Math.PI;
    pts.push(new THREE.Vector3(x0 + s * (x1 - x0), radius * Math.sin(angle), radius * Math.cos(angle)));
  }
  return pts;
}

let A = 1, omega = 2;
ui.slider('Amplitude A', { min: 0, max: 1.5, step: 0.05, value: 1 }, v => { A = v; });
ui.slider('ω (rad/s)', { min: 0.5, max: 6, step: 0.1, value: 2 }, v => { omega = v; });

onFrame((t) => {
  const x = A * Math.cos(omega * t);
  mass.position.x = x;
  spring.geometry.dispose();                       // free the old line before making a new one
  spring.geometry = new THREE.BufferGeometry().setFromPoints(springPoints(-2.9, x - 0.5));
});

camera.position.set(0, 2, 7);
`
  },
  {
    title: '7. Bending of a cantilever beam',
    text: threeTx`A shape is a list of points (**vertices**). Moving them deforms the shape: keep a copy of the starting points, compute the new ones, then set \`needsUpdate = true\`.

Cantilever of length $L$, fixed at $x = 0$, load $P$ at the free end. With the tip deflection $\delta = PL^3/(3EI)$:
$$v(x) = \delta\,\frac{x^2(3L - x)}{2L^3}, \qquad \theta(x) = v'(x) = \delta\,\frac{3x(2L - x)}{2L^3}$$
Plane sections stay plane: a point at height $y$ also moves by $u = -y\,\theta(x)$ along the beam. The bending stress $\sigma = M y / I$ with $M = P(L - x)$ is largest at the wall: **red** = tension (top), **blue** = compression (bottom). Each vertex gets its own colour (\`vertexColors: true\`).`,
    height: 380,
    code: String.raw`const L = 6, h = 0.6, b = 0.5, maxTip = 2.5;

const geo = new THREE.BoxGeometry(L, h, b, 60, 8, 4);   // 60 pieces along x so it can bend smoothly
geo.translate(L / 2, 0, 0);                              // beam from x = 0 to x = L
const start = geo.attributes.position.array.slice();     // the undeformed points (x, y, z, x, y, z, …)
const colors = new Float32Array(start.length);
geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
scene.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })));

// Undeformed beam as grey edges, the wall, and the load
const ghost = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(L, h, b)), new THREE.LineBasicMaterial({ color: '#94a3b8' }));
ghost.position.x = L / 2;
const wall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.5, 1.5), new THREE.MeshStandardMaterial({ color: '#475569' }));
wall.position.x = -0.1;
const load = new THREE.ArrowHelper(new THREE.Vector3(0, -1, 0), new THREE.Vector3(), 1.2, 'crimson', 0.3, 0.18);
scene.add(ghost, wall, load);

// Stress colour: s from −1 (compression, blue) through 0 (white) to +1 (tension, red)
const blue = new THREE.Color('#2563eb'), white = new THREE.Color('#f8fafc'), red = new THREE.Color('#dc2626');
const c = new THREE.Color();
const stressColor = (s) => (s < 0 ? c.copy(white).lerp(blue, -s) : c.copy(white).lerp(red, s));

function bend(tip) {
  const p = geo.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) {
    const x = start[i], y = start[i + 1];
    const v = -tip * x * x * (3 * L - x) / (2 * L ** 3);         // deflection (downwards)
    const slope = -tip * 3 * x * (2 * L - x) / (2 * L ** 3);     // v'(x)
    p[i] = x - y * slope;                                        // the section turns with the slope
    p[i + 1] = y + v;
    stressColor(Math.min(1, tip) * ((L - x) / L) * (y / (h / 2))).toArray(colors, i);   // stronger colour for a bigger load
  }
  geo.attributes.position.needsUpdate = true;
  geo.attributes.color.needsUpdate = true;
  geo.computeVertexNormals();                                    // fix the shading after moving points
  load.position.set(L, 1.6 - tip, 0);
}

ui.text('red = tension, blue = compression');
ui.slider('Tip deflection δ', { min: 0, max: maxTip, step: 0.05, value: 1.2 }, bend);
camera.position.set(3, 1.5, 9);
controls.target.set(3, -0.5, 0);
`
  },
  {
    title: '8. Torsion of a round bar',
    text: threeTx`The bottom end is fixed and the top end is turned by the angle $\varphi$. Each cross-section turns by
$$\theta(z) = \varphi\,\frac{z}{L}$$
so straight lines drawn on the surface become **helices**. The shear stress $\tau = T r / J$ is zero on the axis and largest at the surface: look at the colours on the top face.

Turning a point $(x, z)$ by an angle $a$ about the vertical axis: $x' = x\cos a + z\sin a$, $\;z' = -x\sin a + z\cos a$.`,
    height: 400,
    code: String.raw`const R = 1, L = 5;
const geo = new THREE.CylinderGeometry(R, R, L, 48, 40);   // 40 rings along the bar so it can twist
geo.translate(0, L / 2, 0);                                // bar from y = 0 to y = L
const start = geo.attributes.position.array.slice();
const colors = new Float32Array(start.length);
geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
scene.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 })));

const base = new THREE.Mesh(new THREE.BoxGeometry(3, 0.2, 3), new THREE.MeshStandardMaterial({ color: '#475569' }));
base.position.y = -0.1;
scene.add(base);

// 12 lines on the surface (straight before twisting)
const lines = [];
for (let k = 0; k < 12; k++) {
  const line = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#111827' }));
  lines.push(line);
  scene.add(line);
}

const low = new THREE.Color('#fef3c7'), high = new THREE.Color('#b91c1c'), c = new THREE.Color();

function twist(phiDeg) {
  const phi = phiDeg * Math.PI / 180;
  const p = geo.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) {
    const x = start[i], y = start[i + 1], z = start[i + 2];
    const a = phi * y / L, ca = Math.cos(a), sa = Math.sin(a);
    p[i] = x * ca + z * sa;                                  // turn the point about the axis
    p[i + 2] = -x * sa + z * ca;
    const r = Math.hypot(x, z) / R;                          // 0 on the axis, 1 at the surface
    c.copy(low).lerp(high, r * Math.min(1, phiDeg / 90)).toArray(colors, i);
  }
  geo.attributes.position.needsUpdate = true;
  geo.attributes.color.needsUpdate = true;
  geo.computeVertexNormals();

  lines.forEach((line, k) => {
    const pts = [];
    for (let j = 0; j <= 60; j++) {
      const y = L * j / 60, a = 2 * Math.PI * k / 12 + phi * y / L;
      pts.push(new THREE.Vector3(1.01 * R * Math.sin(a), y, 1.01 * R * Math.cos(a)));
    }
    line.geometry.dispose();
    line.geometry = new THREE.BufferGeometry().setFromPoints(pts);
  });
}

ui.slider('Twist angle φ (degrees)', { min: 0, max: 180, step: 1, value: 60 }, twist);
camera.position.set(6, 5, 7);
controls.target.set(0, 2.5, 0);
`
  },
  {
    title: '9. Simple shear',
    text: threeTx`In simple shear every point moves sideways in proportion to its height:
$$x' = x + \gamma\,y$$
Squares become parallelograms and the right angle between the edges changes by $\gamma$, the **shear strain** (in radians). The grid on the front face shows it; the grey box is the starting shape.`,
    height: 340,
    code: String.raw`const a = 2;
const geo = new THREE.BoxGeometry(a, a, a, 6, 6, 6);
geo.translate(0, a / 2, 0);                              // from y = 0 to y = a
const start = geo.attributes.position.array.slice();
scene.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#38bdf8', transparent: true, opacity: 0.6 })));

const ghost = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(a, a, a)), new THREE.LineBasicMaterial({ color: '#94a3b8' }));
ghost.position.y = a / 2;
scene.add(ghost);

const grid = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#0c4a6e' }));
scene.add(grid);

const right = new THREE.Vector3(1, 0, 0), left = new THREE.Vector3(-1, 0, 0);
const topForce = new THREE.ArrowHelper(right, new THREE.Vector3(), 1.2, 'crimson', 0.3, 0.18);
const bottomForce = new THREE.ArrowHelper(left, new THREE.Vector3(0.6, -0.15, a / 2 + 0.3), 1.2, 'crimson', 0.3, 0.18);
scene.add(topForce, bottomForce);

const info = ui.text('');

function shear(gamma) {
  const p = geo.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) p[i] = start[i] + gamma * start[i + 1];   // x' = x + γ y
  geo.attributes.position.needsUpdate = true;
  geo.computeVertexNormals();

  // Grid on the front face (pairs of points = line pieces)
  const z = a / 2 + 0.005, n = 6, move = (x, y) => new THREE.Vector3(x + gamma * y, y, z);
  const pts = [];
  for (let k = 0; k <= n; k++) {
    const x = -a / 2 + a * k / n, y = a * k / n;
    pts.push(move(x, 0), move(x, a));          // lines going up
    pts.push(move(-a / 2, y), move(a / 2, y)); // lines going across
  }
  grid.geometry.dispose();
  grid.geometry = new THREE.BufferGeometry().setFromPoints(pts);

  topForce.position.set(-0.6 + gamma * a, a + 0.15, a / 2 + 0.3);
  info.textContent = 'γ = ' + gamma.toFixed(2) + ' rad = ' + (gamma * 180 / Math.PI).toFixed(1) + '°';
}

ui.slider('Shear strain γ', { min: 0, max: 0.8, step: 0.01, value: 0.3 }, shear);
camera.position.set(2, 2.5, 7);
controls.target.set(0.4, 1, 0);
`
  },
  {
    title: '10. Grains and grain boundaries',
    text: threeTx`A metal is made of **grains**. A simple model: scatter some seed points in a cube; every small cube (**voxel**) belongs to the nearest seed (a *Voronoi* diagram). A voxel touching a voxel of another grain lies on a **grain boundary** (drawn darker).

Thousands of equal cubes are drawn fast with an \`InstancedMesh\`: one shape, drawn many times with a different position and colour each (\`setMatrixAt\`, \`setColorAt\`). Use **Cut at x** to look inside.`,
    height: 420,
    code: String.raw`const N = 24;                                    // voxels per side (24³ = 13 824 cubes)
const idx = (i, j, k) => i + N * (j + N * k);   // position of voxel (i, j, k) in one long list
const grainOf = new Int32Array(N * N * N);
let colors = [];

let seed = 7;
function random() {                             // repeatable random numbers (same picture every Run)
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
}

function makeGrains(count) {
  seed = 7;
  const seeds = [];
  for (let g = 0; g < count; g++) seeds.push([random() * N, random() * N, random() * N]);
  colors = seeds.map((_, g) => new THREE.Color().setHSL(g / count, 0.5 + 0.3 * random(), 0.55));
  for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    let best = 0, bestD = Infinity;
    seeds.forEach((s, g) => {
      const d = (i + 0.5 - s[0]) ** 2 + (j + 0.5 - s[1]) ** 2 + (k + 0.5 - s[2]) ** 2;
      if (d < bestD) { bestD = d; best = g; }
    });
    grainOf[idx(i, j, k)] = best;
  }
}

const neighbours = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
function onBoundary(i, j, k) {
  const g = grainOf[idx(i, j, k)];
  return neighbours.some(([a, b, c]) => {
    const x = i + a, y = j + b, z = k + c;
    if (x < 0 || y < 0 || z < 0 || x >= N || y >= N || z >= N) return false;
    return grainOf[idx(x, y, z)] !== g;
  });
}

const cells = new THREE.InstancedMesh(new THREE.BoxGeometry(0.92, 0.92, 0.92), new THREE.MeshStandardMaterial({ roughness: 0.7 }), N * N * N);
scene.add(cells);
const helper = new THREE.Object3D();             // only used to build each cube's position
const shade = new THREE.Color();
const settings = { cut: N, boundaryOnly: false };

function draw() {
  let n = 0;
  for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < settings.cut; i++) {
    const boundary = onBoundary(i, j, k);
    if (settings.boundaryOnly && !boundary) continue;
    helper.position.set(i - N / 2, j - N / 2, k - N / 2);
    helper.updateMatrix();
    cells.setMatrixAt(n, helper.matrix);
    shade.copy(colors[grainOf[idx(i, j, k)]]);
    if (boundary && !settings.boundaryOnly) shade.multiplyScalar(0.5);
    cells.setColorAt(n, shade);
    n++;
  }
  cells.count = n;                               // draw only the cubes we kept
  cells.instanceMatrix.needsUpdate = true;
  if (cells.instanceColor) cells.instanceColor.needsUpdate = true;
}

ui.slider('Number of grains', { min: 2, max: 40, step: 1, value: 12 }, v => { makeGrains(v); draw(); });
ui.slider('Cut at x', { min: 1, max: N, step: 1, value: N }, v => { settings.cut = v; draw(); });
ui.checkbox('Only grain-boundary voxels', false, on => { settings.boundaryOnly = on; draw(); });
camera.position.set(30, 24, 38);
`
  }
];

const THREE_TUTORIAL_INTRO = threeTx`This note teaches **three.js** (a library that draws 3D pictures in the browser) one small step at a time. Every lesson has a **3D view** block: press **Run** to see it.

**Using a 3D view block**
- **Run** — runs the code and shows the 3D view. Drag to turn, scroll to zoom, right-drag (or Shift + drag) to move.
- **Snapshot** — keeps the current picture and camera angle. The note shows this picture when it opens, and the PDF prints it. Press Run again to get the live view back.
- **Reset view** — back to the camera angle the code set. **Stop** — back to the picture.
- Click the block to edit it: the code, **Width** (% of the page) and **Height** (pixels). Press **Run** to see your changes.
- A mistake in the code shows in red under the view; the rest of the note keeps working.
- To add your own: **+ block → 3D view**.

**What is ready in every block** (you do not have to create these)
- \`THREE\` — the three.js library: \`new THREE.Mesh(…)\`, \`new THREE.Vector3(…)\`, …
- \`scene\` — the world; \`scene.add(obj)\` puts something in it
- \`camera\` — the eye; \`controls\` — the mouse controls (\`controls.target\` is the point it looks at)
- \`lights\` — a soft light plus one sun; \`renderer\` — draws the picture
- \`ui\` — sliders, check boxes, buttons and text; \`onFrame\` — animation; \`view.width\`, \`view.height\``;

const THREE_TUTORIAL_CHEATSHEET = threeTx`**Shapes**: \`BoxGeometry(w, h, d)\` · \`SphereGeometry(r)\` · \`CylinderGeometry(rTop, rBottom, h)\` · \`ConeGeometry(r, h)\` · \`TorusGeometry(R, r)\` · \`PlaneGeometry(w, h)\`
**Materials**: \`MeshStandardMaterial({ color, roughness, metalness, transparent, opacity, wireframe, side: THREE.DoubleSide })\` · \`MeshBasicMaterial\` · \`LineBasicMaterial\`
**Object**: \`new THREE.Mesh(shape, material)\` · \`.position.set(x, y, z)\` · \`.rotation.x = rad\` · \`.scale.set(sx, sy, sz)\` · \`scene.add(obj)\` · \`scene.remove(obj)\`
**Group**: \`const g = new THREE.Group(); g.add(a, b);\` — move or turn several objects together
**Helpers**: \`AxesHelper(size)\` · \`GridHelper(size, squares)\` · \`ArrowHelper(dir, start, length, colour)\`
**Camera**: \`camera.position.set(x, y, z)\` · \`controls.target.set(x, y, z)\` · \`controls.autoRotate = true\`
**Background**: \`scene.background = new THREE.Color('white')\`
**Angles**: radians — \`deg * Math.PI / 180\`
**Deforming a shape**: change \`geo.attributes.position.array\`, then \`geo.attributes.position.needsUpdate = true\` and \`geo.computeVertexNormals()\`
**Look things up**: the three.js documentation (threejs.org/docs) — every class used here has a page with its settings.`;

let threeTutorialIdCounter = 0;
function threeTutorialBlockId() {
  threeTutorialIdCounter += 1;
  return `b_${Date.now()}_t${threeTutorialIdCounter}_${Math.random().toString(36).slice(2, 6)}`;
}

/** The tutorial as a list of blocks (headings, text and 3D view blocks). */
export function BuildThreeTutorialBlocks() {
  const blocks = [
    { id: threeTutorialBlockId(), type: 'text', content: THREE_TUTORIAL_INTRO, bulletStyle: 'disc' }
  ];
  THREE_LESSONS.forEach((lesson) => {
    blocks.push({ id: threeTutorialBlockId(), type: 'heading', level: 'h2', title: lesson.title });
    blocks.push({ id: threeTutorialBlockId(), type: 'text', content: lesson.text, bulletStyle: 'disc' });
    blocks.push({
      id: threeTutorialBlockId(), type: 'three', code: lesson.code,
      width: 100, height: lesson.height, allowNumbering: false, caption: ''
    });
  });
  blocks.push({ id: threeTutorialBlockId(), type: 'heading', level: 'h2', title: 'Cheat sheet' });
  blocks.push({ id: threeTutorialBlockId(), type: 'text', content: THREE_TUTORIAL_CHEATSHEET, bulletStyle: 'disc' });
  return blocks;
}

export function FindThreeTutorialNote() {
  return (NotesState.notes || []).find(n => n && (n.slug === THREE_TUTORIAL_SLUG || n.title === THREE_TUTORIAL_TITLE)) || null;
}

/** Opens the tutorial note; creates it first (once) when the notes do not have it. */
export function OpenThreeTutorialNote() {
  let note = FindThreeTutorialNote();
  if (!note) {
    note = {
      id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      slug: THREE_TUTORIAL_SLUG,
      title: THREE_TUTORIAL_TITLE,
      folder: 'Tutorials',
      tags: ['three.js', 'tutorial'],
      description: 'Step-by-step three.js lessons: shapes, light, arrows, sliders, animation, bending, torsion, shear, grains.',
      properties: [],
      meta: { created: new Date().toISOString().slice(0, 10), author: 'TeXidian' },
      flashcard: { isFlashcard: false, front: THREE_TUTORIAL_TITLE, back: '' },
      blocks: BuildThreeTutorialBlocks(),
      autoNumbering: { h1: 'numeric', h2: 'none', h3: 'none' },
      logo: null,
      macros: { equation: '', tikz: '' }
    };
    if (!Array.isArray(NotesState.notes)) NotesState.notes = [];
    NotesState.notes.unshift(note);
    if (!Array.isArray(NotesState.folders)) NotesState.folders = [];
    if (!NotesState.folders.includes('Tutorials')) NotesState.folders.push('Tutorials');
    SaveNotesState(null, { immediate: true });
  }
  window.location.hash = `#Notes?id=${encodeURIComponent(note.id)}`;
  return note;
}
