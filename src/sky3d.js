// src/sky3d.js
import * as THREE from "three";

const RADIUS = 500;
const deg = (d) => (d * Math.PI) / 180;

const vertexShader = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aBright;
  attribute float aPhase;
  attribute float aSpeed;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec3 uStarColor;
  uniform float uAlphaScale;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Slow pulse: size and brightness rise and fall together
    float pulse = 0.5 + 0.5 * sin(uTime * aSpeed + aPhase);

    // Occasional blink: a sharp dip in brightness for a fraction of each cycle
    float blink = pow(max(sin(uTime * aSpeed * 0.35 + aPhase * 2.0), 0.0), 12.0);

    vAlpha = aBright * (0.6 + 0.4 * pulse) * (1.0 - 0.8 * blink) * 1.5 * uAlphaScale;
    gl_PointSize = aSize * uPixelRatio * (0.85 + 0.4 * pulse);

    vColor = aColor * uStarColor;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    float halo = smoothstep(0.5, 0.0, d) * 0.6;  // soft outer glow
    float core = smoothstep(0.18, 0.0, d);       // solid bright center
    float intensity = clamp((halo + core) * vAlpha, 0.0, 1.0);
    gl_FragColor = vec4(vColor, intensity);
  }
`;

export async function startSky(canvas, url = `${import.meta.env.BASE_URL}sky.json`) {
  const allStars = await fetch(url).then((r) => r.json());
  const stars = allStars.filter((_, i) => i % 2 === 0);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
//  scene.background = new THREE.Color(0x05070f);

  const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 2000);
  camera.rotation.order = "YXZ";

  const count = stars.length;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const brights = new Float32Array(count);
  const phases = new Float32Array(count);
  const speeds = new Float32Array(count);

  stars.forEach((s, i) => {
    const alt = deg(s.alt);
    const az = deg(s.az);
    positions.set(
      [
        RADIUS * Math.cos(alt) * Math.sin(az),
        RADIUS * Math.sin(alt),
        -RADIUS * Math.cos(alt) * Math.cos(az),
      ],
      i * 3
    );

    // Brighter stars (lower magnitude) are larger and more opaque
    const brightness = Math.min(1, Math.max(0.4, (6.5 - s.mag) / 8));
    colors.set([1, 1, 1], i * 3); // white; tint here if you want warm/cool stars
    sizes[i] = (5 + brightness * 5) * 0.8;
    brights[i] = brightness;

    // Random per-star phase and speed so stars don't pulse in unison
    phases[i] = Math.random() * Math.PI * 2;
    speeds[i] = 3 + Math.random() * 1.6;
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aBright", new THREE.BufferAttribute(brights, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));

  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uStarColor: { value: new THREE.Color(1, 1, 1) },
      uAlphaScale: { value: 1 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  function applySkyTheme(theme) {
    if (theme === "light") {
      material.uniforms.uStarColor.value.setRGB(0.45, 0.74, 1.0);
      material.uniforms.uAlphaScale.value = 1.35;
      material.blending = THREE.NormalBlending;
    } else {
      material.uniforms.uStarColor.value.setRGB(1.0, 1.0, 1.0);
      material.uniforms.uAlphaScale.value = 1.0;
      material.blending = THREE.AdditiveBlending;
    }
    material.needsUpdate = true;
  }

  applySkyTheme(document.documentElement.dataset.theme || "dark");
  window.addEventListener("themechange", (e) => applySkyTheme(e.detail.theme));

  scene.add(new THREE.Points(geometry, material));

  // Drag to look around (listeners on window so the text overlay doesn't block them)
  // Start tilted up by half the vertical FOV so the alt=0 horizon sits at the bottom of the screen
  let yaw = 0, pitch = deg(camera.fov / 2), dragging = false, lastX = 0, lastY = 0;
  window.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  });
  window.addEventListener("pointerup", () => (dragging = false));
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    yaw -= (e.clientX - lastX) * 0.003;
    pitch = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, pitch + (e.clientY - lastY) * 0.003));
    lastX = e.clientX;
    lastY = e.clientY;
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  });

  const clock = new THREE.Clock();
  function animate() {
    material.uniforms.uTime.value = clock.getElapsedTime();
    camera.rotation.set(pitch, yaw, 0);
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
}
