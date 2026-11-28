import * as THREE from "https://unpkg.com/three@0.160.0/build/three.module.js";

const canvas = document.getElementById("threeCanvas");
const stage = document.querySelector(".character-stage");

if (canvas && stage) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.15, 7.2);

  const pink = new THREE.Color("#ff6fae");
  const violet = new THREE.Color("#7c4dff");
  const blue = new THREE.Color("#38bdf8");
  const gold = new THREE.Color("#ffb020");

  scene.add(new THREE.AmbientLight(0xffffff, 1.7));
  const keyLight = new THREE.PointLight(pink, 18, 20);
  keyLight.position.set(-2.4, 2.2, 3.5);
  scene.add(keyLight);
  const rimLight = new THREE.PointLight(blue, 14, 20);
  rimLight.position.set(2.6, -1.4, 3.2);
  scene.add(rimLight);

  const group = new THREE.Group();
  scene.add(group);

  const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.18, 0.32, 180, 24),
    new THREE.MeshStandardMaterial({ color: violet, roughness: 0.22, metalness: 0.35, emissive: violet, emissiveIntensity: 0.16 })
  );
  knot.position.set(0, 0.05, -0.4);
  group.add(knot);

  const ringMaterial = new THREE.MeshBasicMaterial({ color: pink, transparent: true, opacity: 0.72 });
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.018, 12, 180), ringMaterial);
  ringA.rotation.x = Math.PI / 2.35;
  group.add(ringA);
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.014, 12, 180), new THREE.MeshBasicMaterial({ color: blue, transparent: true, opacity: 0.55 }));
  ringB.rotation.y = Math.PI / 3;
  ringB.rotation.x = Math.PI / 4;
  group.add(ringB);

  const orbGeometry = new THREE.SphereGeometry(0.09, 20, 20);
  const orbColors = [pink, blue, gold, violet];
  const orbs = [];
  for (let i = 0; i < 18; i += 1) {
    const orb = new THREE.Mesh(orbGeometry, new THREE.MeshStandardMaterial({ color: orbColors[i % orbColors.length], roughness: 0.18, metalness: 0.25, emissive: orbColors[i % orbColors.length], emissiveIntensity: 0.35 }));
    const angle = (i / 18) * Math.PI * 2;
    orb.userData = { angle, radius: 1.65 + (i % 4) * 0.16, speed: 0.35 + (i % 5) * 0.06, lift: Math.sin(angle * 2) * 0.35 };
    orbs.push(orb);
    group.add(orb);
  }

  const particleCount = 260;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 6.4;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 4.6;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 3.2;
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: 0xffffff, size: 0.035, transparent: true, opacity: 0.82 }));
  scene.add(particles);

  let targetX = 0;
  let targetY = 0;
  stage.addEventListener("pointermove", (event) => {
    const rect = stage.getBoundingClientRect();
    targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.55;
    targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.35;
  });
  stage.addEventListener("pointerleave", () => { targetX = 0; targetY = 0; });

  function resize() {
    const rect = stage.getBoundingClientRect();
    const width = Math.max(280, rect.width);
    const height = Math.max(280, rect.height);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    if (document.hidden) return;
    const t = clock.getElapsedTime();
    group.rotation.y += (targetX - group.rotation.y) * 0.045;
    group.rotation.x += (targetY - group.rotation.x) * 0.045;
    knot.rotation.x = t * 0.28;
    knot.rotation.y = t * 0.42;
    ringA.rotation.z = t * 0.22;
    ringB.rotation.z = -t * 0.16;
    particles.rotation.y = t * 0.035;
    orbs.forEach((orb) => {
      const a = orb.userData.angle + t * orb.userData.speed;
      orb.position.set(Math.cos(a) * orb.userData.radius, Math.sin(a * 1.4) * 0.55 + orb.userData.lift, Math.sin(a) * 0.75);
    });
    renderer.render(scene, camera);
  }

  resize();
  window.addEventListener("resize", resize);
  animate();
}
