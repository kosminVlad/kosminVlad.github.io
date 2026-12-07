/* Hero scene: the dll logo as a glossy 3D object in front of volumetric light rays.
   Needs three.js (r128, loaded from the CDN in index.html) and logo-data.js (LOGO_SHAPES).
   Layers, back to front: light rays -> floating dust -> logo (3 extruded pieces). */

(function heroScene() {
  const canvas = document.getElementById('c');
  if (!window.THREE || !canvas) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Renderer, scene, camera ---------- */

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0); // transparent: the page background shows through
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 60);
  camera.position.z = 6;

  /* ---------- Light rays (full-screen-ish plane with a fragment shader) ---------- */

  // Three main beams shoot out of the gaps between the logo pieces (up, lower-left, lower-right),
  // thin noisy rays fill the space between them, and a soft glow sits in the middle.
  const rayUniforms = {
    uT: { value: 0 }, // time in seconds
    uK: { value: 0 }, // fade-in factor 0..1
  };

  const rays = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.ShaderMaterial({
      uniforms: rayUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: `
        uniform float uT, uK;
        varying vec2 vUv;

        float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
        float noise(float x) {
          float i = floor(x), f = fract(x);
          f = f * f * (3. - 2. * f);
          return mix(hash(i), hash(i + 1.), f);
        }

        void main() {
          vec2 p = (vUv - .5) * 16.;                 // position relative to the centre
          float dist = length(p), angle = atan(p.y, p.x);

          float mainBeams = pow(.5 + .5 * cos(3. * (angle - 1.5708)), 5.); // 3-fold symmetry
          float fine = noise(angle * 14. + uT * .15) * noise(angle * 31. - uT * .1);
          float rays = mainBeams * (.55 + .9 * fine) + .3 * fine * fine;

          float falloff = exp(-dist * .3) * smoothstep(.2, 1.2, dist);
          float core = exp(-dist * dist * .6);
          float breathing = .85 + .15 * sin(uT * 1.2);
          float edgeFade = smoothstep(8., 5., dist);
          float intensity = (rays * falloff * .95 + core * .5) * breathing * edgeFade * uK;

          vec3 color = mix(vec3(.43, .29, 1.), vec3(.23, .42, 1.), smoothstep(0., 6., dist)); // violet -> blue
          gl_FragColor = vec4(color, intensity);
        }`,
    }),
  );
  rays.position.z = -1.8;
  scene.add(rays);

  /* ---------- Dust: 140 soft particles drifting upwards ---------- */

  function makeSoftDotTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.4, 'rgba(255,255,255,.4)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  const DUST_COUNT = 140;
  const dustPositions = new Float32Array(DUST_COUNT * 3);
  const dustSpeeds = new Float32Array(DUST_COUNT);
  for (let i = 0; i < DUST_COUNT; i++) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 10; // x
    dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 6; // y
    dustPositions[i * 3 + 2] = -2 + Math.random() * 4; // z
    dustSpeeds[i] = 0.04 + Math.random() * 0.08;
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dust = new THREE.Points(
    dustGeometry,
    new THREE.PointsMaterial({
      map: makeSoftDotTexture(),
      color: 0xb6a6ff,
      size: 0.09,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  scene.add(dust);

  /* ---------- Studio environment: what the glossy logo reflects ---------- */

  // A tiny virtual photo studio (dark room + 4 bright soft-boxes) baked into a reflection map.
  function makeStudioEnvironment() {
    const studio = new THREE.Scene();
    studio.add(
      new THREE.Mesh(
        new THREE.BoxGeometry(30, 30, 30),
        new THREE.MeshBasicMaterial({ color: 0x05030f, side: THREE.BackSide }),
      ),
    );
    const softBox = (width, height, x, y, z, color, brightness) => {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, 0.3),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(brightness) }),
      );
      panel.position.set(x, y, z);
      panel.lookAt(0, 0, 0);
      studio.add(panel);
    };
    softBox(14, 3, 0, 9, 2, 0xffffff, 6); // white key light from above
    softBox(3, 12, -9, 0, 3, 0x6d4bff, 9); // violet from the left
    softBox(3, 12, 9, -1, 3, 0x3b6cff, 9); // blue from the right
    softBox(12, 2, 0, -8, 4, 0xb6a6ff, 4); // soft fill from below

    const generator = new THREE.PMREMGenerator(renderer);
    const texture = generator.fromScene(studio, 0.04).texture;
    generator.dispose();
    return texture;
  }

  /* ---------- Logo: each polygon of LOGO_SHAPES becomes a bevelled 3D piece ---------- */

  const logo = new THREE.Group();
  logo.position.z = -0.5;
  logo.scale.setScalar(1.25);
  scene.add(logo);

  const glossyDarkMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x0b0826,
    metalness: 0.75,
    roughness: 0.2,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMap: makeStudioEnvironment(),
    envMapIntensity: 1.25,
  });

  const pieces = LOGO_SHAPES.map((points) => {
    const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.32,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.035,
      bevelSegments: 5,
      curveSegments: 1,
    });
    geometry.translate(0, 0, -0.16); // centre the thickness around z = 0

    const piece = new THREE.Mesh(geometry, glossyDarkMaterial);
    // Direction from the logo centre to this piece - used for the "fly in and assemble" intro.
    const centre = points.reduce(
      (sum, [x, y]) => ({ x: sum.x + x / points.length, y: sum.y + y / points.length }),
      { x: 0, y: 0 },
    );
    const length = Math.hypot(centre.x, centre.y) || 1;
    piece.userData = { dirX: centre.x / length, dirY: centre.y / length };
    logo.add(piece);
    return piece;
  });

  /* ---------- Lights ---------- */

  const keyLight = new THREE.DirectionalLight(0xffffff, 0.5);
  keyLight.position.set(0, 4, 6);
  scene.add(keyLight);

  const sweepLight = new THREE.PointLight(0x8b7bff, 3, 14); // slowly orbits and sweeps across the logo
  scene.add(sweepLight);

  /* ---------- Size and pointer ---------- */

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener('resize', resize);

  const pointer = { x: 0, y: 0 }; // -0.5 .. 0.5 across the window
  const smooth = { x: 0, y: 0 }; // eased copy, so the logo feels heavy
  addEventListener('pointermove', (event) => {
    pointer.x = event.clientX / innerWidth - 0.5;
    pointer.y = event.clientY / innerHeight - 0.5;
  });

  /* ---------- Animation loop ---------- */

  let startTime = null;

  function animate(now) {
    if (startTime === null) startTime = now;
    const time = reducedMotion ? 4 : now / 1000; // continuous animation clock
    const sinceStart = reducedMotion ? 9 : (now - startTime) / 1000; // for the intro only

    smooth.x += (pointer.x - smooth.x) * 0.05;
    smooth.y += (pointer.y - smooth.y) * 0.05;

    // Intro: pieces fly in from the sides, spinning, and snap together over 2.6 s (ease-out cubic).
    const progress = Math.min(1, sinceStart / 2.6);
    const eased = 1 - Math.pow(1 - progress, 3);
    pieces.forEach((piece, i) => {
      const offset = (1 - eased) * 3.4;
      piece.position.set(piece.userData.dirX * offset, piece.userData.dirY * offset, -(1 - eased) * 2.5);
      piece.rotation.z = (1 - eased) * (i % 2 ? 1.3 : -1.3);
      piece.scale.setScalar(0.55 + 0.45 * eased);
    });

    // Gentle sway + tilt towards the pointer + floating up and down.
    logo.rotation.set(
      smooth.y * 0.32 + Math.sin(time * 0.5) * 0.05,
      smooth.x * 0.55 + Math.sin(time * 0.4) * 0.12,
      0,
    );
    logo.position.y = Math.sin(time * 0.8) * 0.06;

    // Rays fade in after the logo has assembled; they stay centred behind it (no pointer offset).
    rayUniforms.uT.value = time;
    rayUniforms.uK.value = Math.min(1, Math.max(0, (sinceStart - 0.8) / 2));
    rays.rotation.z = Math.sin(time * 0.12) * 0.03;

    sweepLight.position.set(Math.cos(time * 0.9) * 3.2, Math.sin(time * 0.6) * 1.6, 2.2);

    // Dust drifts upward and wraps around.
    for (let i = 0; i < DUST_COUNT; i++) {
      dustPositions[i * 3 + 1] += dustSpeeds[i] * 0.016;
      if (dustPositions[i * 3 + 1] > 3) dustPositions[i * 3 + 1] = -3;
    }
    dustGeometry.attributes.position.needsUpdate = true;
    dust.position.x = -smooth.x * 0.4;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
})();
