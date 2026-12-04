/**
 * 03_Notes/M_Three_View/00_Three_Defaults.js
 * Starting values of a new 3D view block (type 'three'): its code and size limits.
 * Kept apart so Block_Engine.js can create the block without loading the block's UI.
 */

export const THREE_DEFAULT_HEIGHT = 400;
export const THREE_MIN_HEIGHT = 120;
export const THREE_MAX_HEIGHT = 1200;

export const THREE_DEFAULT_CODE = `// A cube you can turn with the mouse.
// Ready to use: THREE, scene, camera, controls, lights, ui, onFrame
// (open "Learn three.js" for step-by-step lessons)

const shape = new THREE.BoxGeometry(2, 2, 2);                          // width, height, depth
const look  = new THREE.MeshStandardMaterial({ color: 'steelblue' });  // surface colour
const cube  = new THREE.Mesh(shape, look);                             // shape + look = object
scene.add(cube);

scene.add(new THREE.AxesHelper(2));   // x red, y green, z blue
`;
