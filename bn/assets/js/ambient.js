/* Ambient hero background for hub pages.
 * - Loads Three.js lazily from CDN only when appropriate.
 * - Respects prefers-reduced-motion and save-data.
 * - No-op fallback: page remains fully usable.
 */
(() => {
  const root = document.body;
  if (!root.classList.contains('hub-page')) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection && navigator.connection.saveData;
  if (reduce || saveData) return;
  const webglSupported = (() => {
    try {
      const probe = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (probe.getContext('webgl2') || probe.getContext('webgl')));
    } catch { return false; }
  })();
  if (!webglSupported) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'ambient-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  root.prepend(canvas);

  const load = () => new Promise((resolve, reject) => {
    if (window.THREE) return resolve(window.THREE);
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.integrity = 'sha384-qOkzR5Ke/XkQxuGVJ9hpFEpDlcoLtWwVYhnJf06cLIZa2vaIptSqaubivErzmD5O';
    s.onload = () => resolve(window.THREE);
    s.onerror = reject;
    document.head.appendChild(s);
  });

  const init = async () => {
    let THREE;
    try { THREE = await load(); } catch { canvas.remove(); return; }
    if (!THREE || !canvas.getContext) { canvas.remove(); return; }

    const renderer = (() => {
      try {
        return new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'low-power' });
      } catch {
        canvas.remove();
        return null;
      }
    })();
    if (!renderer) return;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 18;

    const count = window.innerWidth < 700 ? 42 : 70;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const speed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 28;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8;
      speed[i] = 0.002 + Math.random() * 0.006;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

    const isDark = () => document.body.classList.contains('dark-mode');
    const mat = new THREE.PointsMaterial({ color: 0x8A6420, size: 0.12, transparent: true, opacity: 0.55 });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    const ringGeo = new THREE.RingGeometry(4.8, 5.0, 80);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x245240, transparent: true, opacity: 0.08, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(6, 2, -2);
    scene.add(ring);

    function resize() {
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let raf = 0; let running = true;
    const tick = () => {
      if (!running) return;
      const arr = geo.attributes.position.array;
      for (let i = 0; i < count; i++) {
        arr[i * 3 + 1] += speed[i];
        if (arr[i * 3 + 1] > 9) arr[i * 3 + 1] = -9;
      }
      geo.attributes.position.needsUpdate = true;
      points.rotation.y += 0.0008;
      ring.rotation.z += 0.0006;
      mat.color.setHex(isDark() ? 0xE3C67A : 0x8A6420);
      ringMat.color.setHex(isDark() ? 0x7FC7A5 : 0x245240);
      ringMat.opacity = isDark() ? 0.10 : 0.07;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };

    const onVis = () => {
      if (document.hidden) { running = false; cancelAnimationFrame(raf); }
      else if (!running) { running = true; raf = requestAnimationFrame(tick); }
    };
    document.addEventListener('visibilitychange', onVis);
    raf = requestAnimationFrame(tick);
  };

  if ('requestIdleCallback' in window) requestIdleCallback(() => init(), { timeout: 1500 });
  else setTimeout(init, 300);
})();
