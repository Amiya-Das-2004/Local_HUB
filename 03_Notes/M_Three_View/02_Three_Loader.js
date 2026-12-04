/**
 * 03_Notes/M_Three_View/02_Three_Loader.js
 * Turns the embedded three.js text (01_Three_Lib_Source.js) into real modules, once, the first
 * time a 3D view is Run. Each text becomes a Blob URL that import() loads; OrbitControls'
 * `import … from 'three'` is pointed at the three.js Blob URL. Works offline, from file:// and
 * localhost, and inside the one-file TeXidian.html (no CDN, no import map).
 */

import { THREE_MODULE_SOURCE, THREE_ORBIT_CONTROLS_SOURCE } from './01_Three_Lib_Source.js';

let threeLibPromise = null;

function threeBlobUrl(source) {
  return URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
}

/** Promise of { THREE, OrbitControls }; loads the library on the first call only. */
export function LoadThreeLibrary() {
  if (threeLibPromise) return threeLibPromise;
  threeLibPromise = (async () => {
    const threeUrl = threeBlobUrl(THREE_MODULE_SOURCE);
    const THREE = await import(threeUrl);
    const orbitSource = THREE_ORBIT_CONTROLS_SOURCE.replace(/from\s*['"]three['"]/g, `from '${threeUrl}'`);
    const { OrbitControls } = await import(threeBlobUrl(orbitSource));
    return { THREE, OrbitControls };
  })();
  // A failed load may be retried with the next Run
  threeLibPromise.catch(() => { threeLibPromise = null; });
  return threeLibPromise;
}

