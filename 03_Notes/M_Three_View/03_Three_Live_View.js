/**
 * 03_Notes/M_Three_View/03_Three_Live_View.js
 * One running 3D view: a three.js scene drawn into a <canvas> inside `host`, built by the
 * block's code. The app prepares the usual pieces (scene, camera, renderer, mouse controls,
 * two lights, a small control panel) and hands them to the code, which only adds things.
 *
 * Browsers allow only a few WebGL views at once, so:
 *   - a view off screen stops drawing (it keeps its state and continues when scrolled back);
 *   - at most THREE_MAX_LIVE_VIEWS run at once: starting one more stops the oldest;
 *   - a view whose block left the page (note closed, block re-drawn) is freed.
 * Stopped views free their WebGL memory; the block shows its snapshot picture again.
 */

import { LoadThreeLibrary } from './02_Three_Loader.js';

export const THREE_MAX_LIVE_VIEWS = 4;
const THREE_DEFAULT_BACKGROUND = '#f8fafc';
const threeLiveViews = new Set();
let threeSweepTimer = null;

// Async function constructor: block code may use `await`.
const ThreeAsyncFunction = Object.getPrototypeOf(async function () { }).constructor;

// Names the block code can use (the order of the arguments below).
export const THREE_CODE_NAMES = ['THREE', 'OrbitControls', 'scene', 'camera', 'renderer', 'controls', 'lights', 'ui', 'onFrame', 'view'];

function ensureThreeLiveStyles() {
  if (typeof document === 'undefined' || document.getElementById('three-live-view-styles')) return;
  const st = document.createElement('style');
  st.id = 'three-live-view-styles';
  st.textContent = `
    .three-live-canvas { display: block; width: 100%; height: 100%; outline: none; touch-action: none; }
    .three-ui-panel { position: absolute; top: 8px; left: 8px; z-index: 2; max-width: min(260px, 70%);
      background: rgba(15, 23, 42, 0.72); color: #f1f5f9; border-radius: 8px; padding: 8px 10px;
      font: 12px/1.4 system-ui, sans-serif; display: flex; flex-direction: column; gap: 6px; }
    .three-ui-panel:empty { display: none; }
    .three-ui-panel label { display: flex; flex-direction: column; gap: 2px; cursor: pointer; }
    .three-ui-panel label.three-ui-check { flex-direction: row; align-items: center; gap: 6px; }
    .three-ui-panel input[type=range] { width: 100%; accent-color: #a78bfa; }
    .three-ui-panel input[type=checkbox] { accent-color: #a78bfa; }
    .three-ui-panel .three-ui-value { font-family: ui-monospace, monospace; opacity: 0.85; }
    .three-ui-panel button { align-self: flex-start; padding: 2px 8px; border-radius: 6px; border: 1px solid rgba(241,245,249,.35);
      background: rgba(255,255,255,.08); color: inherit; cursor: pointer; font: inherit; }
    .three-ui-panel button:hover { background: rgba(255,255,255,.18); }
  `;
  document.head.appendChild(st);
}

// Small controls drawn over the view (they are not part of the snapshot picture).
function makeThreeUi(panel) {
  const rangeDigits = (step) => {
    const s = String(step);
    return s.includes('.') ? s.split('.')[1].length : 0;
  };
  return {
    /** ui.slider('Threshold', { min: 0, max: 1, step: 0.01, value: 0.5 }, v => …) → current value via .value */
    slider(label, { min = 0, max = 1, step = 0.01, value = min } = {}, onChange = null) {
      const wrap = document.createElement('label');
      const head = document.createElement('span');
      const val = document.createElement('span');
      val.className = 'three-ui-value';
      const input = document.createElement('input');
      Object.assign(input, { type: 'range', min, max, step, value });
      const show = () => { val.textContent = Number(input.value).toFixed(rangeDigits(step)); };
      head.append(String(label) + ': ', val);
      show();
      input.addEventListener('input', () => {
        show();
        if (onChange) onChange(Number(input.value));
      });
      wrap.append(head, input);
      panel.appendChild(wrap);
      if (onChange) onChange(Number(input.value));
      return input;
    },
    /** ui.checkbox('Auto rotate', false, on => …) */
    checkbox(label, checked = false, onChange = null) {
      const wrap = document.createElement('label');
      wrap.className = 'three-ui-check';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = Boolean(checked);
      input.addEventListener('change', () => { if (onChange) onChange(input.checked); });
      wrap.append(input, String(label));
      panel.appendChild(wrap);
      if (onChange) onChange(input.checked);
      return input;
    },
    /** ui.button('Reset', () => …) */
    button(label, onClick = null) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = String(label);
      b.addEventListener('click', () => { if (onClick) onClick(); });
      panel.appendChild(b);
      return b;
    },
    /** ui.text('Hello') → element; change it later with el.textContent = '…' */
    text(content = '') {
      const d = document.createElement('div');
      d.textContent = String(content);
      panel.appendChild(d);
      return d;
    }
  };
}

function threeDisposeScene(scene) {
  scene.traverse((obj) => {
    if (obj.geometry && obj.geometry.dispose) obj.geometry.dispose();
    const mats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
    mats.forEach((m) => {
      Object.values(m).forEach((v) => { if (v && v.isTexture) v.dispose(); });
      if (m.dispose) m.dispose();
    });
  });
}

function threeSweep() {
  threeLiveViews.forEach((v) => { if (!v.host.isConnected) v.stop(); });
  if (!threeLiveViews.size && threeSweepTimer) {
    clearInterval(threeSweepTimer);
    threeSweepTimer = null;
  }
}

/** Stops every running 3D view (e.g. before printing). */
export function StopAllThreeLiveViews() {
  Array.from(threeLiveViews).forEach((v) => v.stop());
}

/**
 * Builds and runs a view inside `host` (an empty element with a size).
 * options: code (string), cameraPose ({ position, target, zoom } or null),
 *          onError(err) for errors after start, onStopped() when the view is freed.
 * Returns a controller: { ready (Promise; rejects on a code error), stop(), snapshot(),
 *          resetView(), getCameraPose(), isRunning() }.
 */
export function StartThreeLiveView(host, { code = '', cameraPose = null, onError = null, onStopped = null } = {}) {
  ensureThreeLiveStyles();
  let stopped = false;
  let visible = true;
  let three = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let controls = null;
  let codePose = null;
  let resizeObs = null;
  let interObs = null;
  const frameFns = [];
  const clockStart = performance.now();
  let lastFrame = clockStart;

  const canvasWrap = document.createElement('div');
  canvasWrap.className = 'three-live-wrap';
  canvasWrap.style.cssText = 'position:absolute;inset:0;';
  const panel = document.createElement('div');
  panel.className = 'three-ui-panel';
  host.append(canvasWrap, panel);
  // Dragging the view must not open the block editor (Block_Item opens it on click).
  const stopClick = (e) => e.stopPropagation();
  host.addEventListener('click', stopClick);

  const size = () => ({
    width: Math.max(1, host.clientWidth),
    height: Math.max(1, host.clientHeight)
  });

  const getCameraPose = () => {
    if (!camera || !controls) return null;
    const r = (n) => Math.round(n * 1e4) / 1e4;
    return {
      position: camera.position.toArray().map(r),
      target: controls.target.toArray().map(r),
      zoom: r(camera.zoom)
    };
  };

  const applyCameraPose = (pose) => {
    if (!pose || !camera || !controls) return;
    if (Array.isArray(pose.position) && pose.position.length === 3) camera.position.fromArray(pose.position);
    if (Array.isArray(pose.target) && pose.target.length === 3) controls.target.fromArray(pose.target);
    if (typeof pose.zoom === 'number' && pose.zoom > 0) camera.zoom = pose.zoom;
    camera.updateProjectionMatrix();
    controls.update();
  };

  const controller = {
    host,
    ready: null,
    isRunning: () => !stopped,
    getCameraPose,
    resetView: () => applyCameraPose(codePose),
    /** Draws one frame at twice the screen sharpness and returns { dataUrl, camera, width, height }. */
    snapshot() {
      if (stopped || !renderer) return null;
      const { width, height } = size();
      const prevRatio = renderer.getPixelRatio();
      renderer.setPixelRatio(Math.max(2, prevRatio));
      renderer.setSize(width, height, false);
      if (controls) controls.update();
      renderer.render(scene, camera);
      let dataUrl = renderer.domElement.toDataURL('image/webp', 0.92);
      if (!dataUrl.startsWith('data:image/webp')) dataUrl = renderer.domElement.toDataURL('image/png');
      renderer.setPixelRatio(prevRatio);
      renderer.setSize(width, height, false);
      renderer.render(scene, camera);
      return { dataUrl, camera: getCameraPose(), width, height };
    },
    stop() {
      if (stopped) return;
      stopped = true;
      threeLiveViews.delete(controller);
      if (resizeObs) resizeObs.disconnect();
      if (interObs) interObs.disconnect();
      host.removeEventListener('click', stopClick);
      try {
        if (renderer) renderer.setAnimationLoop(null);
        if (controls) controls.dispose();
        if (scene) threeDisposeScene(scene);
        if (renderer) {
          renderer.dispose();
          renderer.forceContextLoss();
        }
      } catch (_) { /* freeing is best effort */ }
      canvasWrap.remove();
      panel.remove();
      if (onStopped) onStopped();
    }
  };

  // Make room: the oldest running view stops when the limit is reached.
  if (threeLiveViews.size >= THREE_MAX_LIVE_VIEWS) {
    const oldest = threeLiveViews.values().next().value;
    if (oldest) oldest.stop();
  }
  threeLiveViews.add(controller);
  if (!threeSweepTimer) threeSweepTimer = setInterval(threeSweep, 2000);

  const fail = (err) => {
    if (stopped) return;
    controller.stop();
    if (onError) onError(err);
  };

  controller.ready = (async () => {
    three = await LoadThreeLibrary();
    if (stopped) return controller;
    const { THREE, OrbitControls } = three;
    const { width, height } = size();

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.domElement.className = 'three-live-canvas';
    canvasWrap.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    scene.background = new THREE.Color(THREE_DEFAULT_BACKGROUND);

    camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 2000);
    camera.position.set(4, 3, 6);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    const lights = new THREE.Group();
    lights.name = 'default lights';
    lights.add(new THREE.AmbientLight(0xffffff, 0.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1.3);
    sun.position.set(5, 8, 6);
    lights.add(sun);
    scene.add(lights);

    const ui = makeThreeUi(panel);
    const onFrame = (fn) => { if (typeof fn === 'function') frameFns.push(fn); };
    const view = {
      get width() { return size().width; },
      get height() { return size().height; },
      canvas: renderer.domElement
    };

    let fn;
    try {
      fn = new ThreeAsyncFunction(...THREE_CODE_NAMES, `"use strict";\n${code}`);
    } catch (err) {
      controller.stop();
      throw err;
    }
    try {
      await fn(THREE, OrbitControls, scene, camera, renderer, controls, lights, ui, onFrame, view);
    } catch (err) {
      controller.stop();
      throw err;
    }
    if (stopped) return controller;

    // The camera the code set up is the "Reset view" pose; a saved snapshot pose wins at start.
    camera.updateProjectionMatrix();
    controls.update();
    codePose = getCameraPose();
    applyCameraPose(cameraPose);

    resizeObs = new ResizeObserver(() => {
      if (stopped) return;
      const s = size();
      renderer.setSize(s.width, s.height, false);
      if (camera.isPerspectiveCamera) camera.aspect = s.width / s.height;
      camera.updateProjectionMatrix();
    });
    resizeObs.observe(host);

    interObs = new IntersectionObserver((entries) => {
      visible = entries.some(e => e.isIntersecting);
    });
    interObs.observe(host);

    renderer.setAnimationLoop((now) => {
      if (stopped || !visible) return;
      const t = (now - clockStart) / 1000;
      const dt = Math.min(0.1, (now - lastFrame) / 1000);
      lastFrame = now;
      try {
        frameFns.forEach(f => f(t, dt));
        controls.update();
        renderer.render(scene, camera);
      } catch (err) {
        fail(err);
      }
    });
    return controller;
  })();

  return controller;
}
