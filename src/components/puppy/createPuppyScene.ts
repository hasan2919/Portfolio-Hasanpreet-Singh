import {
  AmbientLight,
  CanvasTexture,
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  GridHelper,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  WebGLRenderer,
  ACESFilmicToneMapping,
  type BufferGeometry,
  type Material,
  type Object3D,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

/* =========================================
   PUPPY SCENE
   A small low-poly puppy built from primitives.
   Its head and eyes follow the pointer; it blinks,
   wags its tail and gets excited when hovered.
   "buddy" mode: drag to spin it 360° (it turns
   back to face you when let go).
   "viewer" mode: a model viewer with orbit and
   zoom controls, auto-rotate, a grid floor and a
   wireframe view.
   Everything is created here and released by
   dispose(), so the component can mount and
   unmount freely.
========================================= */

export type PuppyOptions = {
  reducedMotion: boolean;
  mode?: "buddy" | "viewer";
};

export type PuppyStats = {
  meshes: number;
  triangles: number;
  vertices: number;
};

export type PuppyScene = {
  /** Pointer target in -1..1 (x right, y down). */
  lookAt: (x: number, y: number) => void;
  setHappy: (happy: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  resize: (width: number, height: number) => void;
  /** Buddy mode: spin by a horizontal drag distance in pixels. */
  spin: (dx: number) => void;
  setWireframe: (on: boolean) => void;
  setAutoRotate: (on: boolean) => void;
  resetView: () => void;
  stats: () => PuppyStats;
  start: () => void;
  stop: () => void;
  dispose: () => void;
};

const COLORS = {
  fur: "#f2c792",
  furDark: "#b8743f",
  cream: "#fff4e4",
  nose: "#2b1d1b",
  eye: "#1a1214",
  tongue: "#ff7d8f",
  cheek: "#ffb3a7",
  collar: "#0f9488",
  tag: "#ffd24d",
};

export function createPuppyScene(canvas: HTMLCanvasElement, options: PuppyOptions): PuppyScene {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  // Reading shader logs forces the driver to finish each compile
  // synchronously (~1 s on load). Keep it for development only.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const viewer = options.mode === "viewer";
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 2.3, 9.6);
  camera.lookAt(0, 1.6, 0);

  scene.add(new HemisphereLight("#fff4ea", "#a9bccf", 1.6));
  scene.add(new AmbientLight("#ffffff", 0.25));
  const key = new DirectionalLight("#ffffff", 2.2);
  key.position.set(3, 6, 5);
  scene.add(key);
  const rim = new DirectionalLight("#9fc9e8", 1.4);
  rim.position.set(-4, 3, -4);
  scene.add(rim);

  // Shared resources, released in dispose().
  const geometries: BufferGeometry[] = [];
  const materials: Material[] = [];
  const geo = <T extends BufferGeometry>(g: T) => (geometries.push(g), g);
  const mat = (color: string, roughness = 0.75) => {
    const m = new MeshStandardMaterial({ color: new Color(color), roughness, metalness: 0 });
    materials.push(m);
    return m;
  };

  const sphere = geo(new SphereGeometry(1, 40, 28));
  const fur = mat(COLORS.fur);
  const furDark = mat(COLORS.furDark);
  const cream = mat(COLORS.cream);
  const nose = mat(COLORS.nose, 0.35);
  const eye = mat(COLORS.eye, 0.2);
  const white = mat("#ffffff", 0.2);
  const tongue = mat(COLORS.tongue, 0.5);
  const collar = mat(COLORS.collar, 0.55);
  const tag = mat(COLORS.tag, 0.3);
  const cheekMat = new MeshBasicMaterial({ color: COLORS.cheek, transparent: true, opacity: 0.55, depthWrite: false });
  materials.push(cheekMat);

  const blob = (material: Material, sx: number, sy: number, sz: number, x = 0, y = 0, z = 0, parent?: Object3D) => {
    const mesh = new Mesh(sphere, material);
    mesh.scale.set(sx, sy, sz);
    mesh.position.set(x, y, z);
    (parent ?? puppy).add(mesh);
    return mesh;
  };

  const puppy = new Group();
  scene.add(puppy);

  // Viewer mode: a grid floor to read the model against.
  let grid: GridHelper | null = null;
  if (viewer) {
    grid = new GridHelper(14, 28, "#5fd3c1", "#3d5a80");
    const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.35;
      materials.push(m);
    });
    geometries.push(grid.geometry);
    scene.add(grid);
  }

  // Soft contact shadow.
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = shadowCanvas.height = 128;
  const sctx = shadowCanvas.getContext("2d");
  if (sctx) {
    const gradient = sctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    gradient.addColorStop(0, "rgba(15,27,45,0.34)");
    gradient.addColorStop(1, "rgba(15,27,45,0)");
    sctx.fillStyle = gradient;
    sctx.fillRect(0, 0, 128, 128);
  }
  const shadowTexture = new CanvasTexture(shadowCanvas);
  const shadowMat = new MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false });
  materials.push(shadowMat);
  const shadow = new Mesh(geo(new PlaneGeometry(3.6, 2.2)), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.01;
  scene.add(shadow);

  // Body (sitting).
  const bodyGroup = new Group();
  puppy.add(bodyGroup);
  blob(fur, 0.85, 0.95, 0.82, 0, 0.92, 0, bodyGroup);
  blob(cream, 0.55, 0.7, 0.4, 0, 1.0, 0.6, bodyGroup); // chest
  // Back legs (haunches) and feet.
  blob(fur, 0.48, 0.5, 0.62, -0.62, 0.48, 0.05, bodyGroup);
  blob(fur, 0.48, 0.5, 0.62, 0.62, 0.48, 0.05, bodyGroup);
  blob(cream, 0.3, 0.18, 0.4, -0.7, 0.14, 0.55, bodyGroup);
  blob(cream, 0.3, 0.18, 0.4, 0.7, 0.14, 0.55, bodyGroup);
  // Front legs and paws.
  const legGeo = geo(new CapsuleGeometry(0.17, 0.7, 6, 16));
  for (const side of [-1, 1]) {
    const leg = new Mesh(legGeo, fur);
    leg.position.set(side * 0.3, 0.55, 0.62);
    leg.rotation.x = 0.12;
    bodyGroup.add(leg);
    blob(cream, 0.24, 0.16, 0.3, side * 0.3, 0.12, 0.78, bodyGroup);
  }

  // Tail (pivot at the base).
  const tail = new Group();
  tail.position.set(0, 0.55, -0.82);
  bodyGroup.add(tail);
  const tailMesh = new Mesh(geo(new CapsuleGeometry(0.11, 0.6, 6, 12)), fur);
  tailMesh.position.set(0, 0.38, -0.12);
  tailMesh.rotation.x = -0.5;
  tail.add(tailMesh);
  blob(cream, 0.13, 0.15, 0.13, 0, 0.72, -0.32, tail);

  // Collar and tag.
  const collarMesh = new Mesh(geo(new TorusGeometry(0.56, 0.08, 12, 40)), collar);
  collarMesh.position.set(0, 1.74, 0.05);
  collarMesh.rotation.x = Math.PI / 2 - 0.25;
  bodyGroup.add(collarMesh);
  const tagMesh = new Mesh(geo(new CylinderGeometry(0.12, 0.12, 0.04, 20)), tag);
  tagMesh.position.set(0, 1.56, 0.58);
  tagMesh.rotation.x = Math.PI / 2 - 0.2;
  bodyGroup.add(tagMesh);

  // Head (pivot at the neck).
  const head = new Group();
  head.position.set(0, 1.9, 0.1);
  head.scale.setScalar(1.28);
  puppy.add(head);
  blob(fur, 0.88, 0.8, 0.8, 0, 0.55, 0, head);
  blob(cream, 0.5, 0.36, 0.42, 0, 0.32, 0.58, head); // muzzle
  blob(nose, 0.15, 0.11, 0.1, 0, 0.45, 0.98, head);
  blob(white, 0.04, 0.03, 0.02, -0.04, 0.5, 1.07, head); // nose shine
  const tongueMesh = blob(tongue, 0.14, 0.05, 0.16, 0, 0.12, 0.86, head);
  blob(cheekMat, 0.16, 0.1, 0.05, -0.55, 0.36, 0.58, head);
  blob(cheekMat, 0.16, 0.1, 0.05, 0.55, 0.36, 0.58, head);

  // Eyes: the pupil group moves towards the pointer.
  const eyes: Group[] = [];
  for (const side of [-1, 1]) {
    const socket = new Group();
    socket.position.set(side * 0.33, 0.62, 0.66);
    head.add(socket);
    const pupil = new Group();
    socket.add(pupil);
    blob(eye, 0.15, 0.17, 0.1, 0, 0, 0, pupil);
    blob(white, 0.055, 0.06, 0.03, -0.045, 0.06, 0.085, pupil);
    blob(white, 0.025, 0.025, 0.02, 0.05, -0.05, 0.09, pupil);
    eyes.push(pupil);
  }

  // Floppy ears (pivot at the top).
  const ears: Group[] = [];
  for (const side of [-1, 1]) {
    const ear = new Group();
    ear.position.set(side * 0.72, 0.98, -0.05);
    head.add(ear);
    blob(furDark, 0.24, 0.5, 0.13, side * 0.12, -0.42, 0, ear);
    ear.rotation.z = side * 0.32;
    ears.push(ear);
  }

  // Viewer mode: orbit camera.
  let controls: OrbitControls | null = null;
  const HOME = { x: 4.2, y: 3.4, z: 8.6 };
  if (viewer) {
    camera.fov = 35;
    camera.position.set(HOME.x, HOME.y, HOME.z);
    controls = new OrbitControls(camera, canvas);
    controls.target.set(0, 1.55, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 4;
    controls.maxDistance = 16;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.autoRotate = !options.reducedMotion;
    controls.autoRotateSpeed = 1.6;
    controls.update();
  }

  // ---- Animation state ----
  let reduced = options.reducedMotion;
  let happy = false;
  let target = { x: 0, y: 0 };
  let current = { x: 0, y: 0 };
  let hop = 0;
  let nextBlink = 1.5;
  let blinkTimer = 0;
  let running = false;
  let frame = 0;
  let last = performance.now();
  let time = 0;
  // Buddy-mode spin (radians) with inertia; settles back to the front.
  let yaw = 0;
  let yawVelocity = 0;
  let idle = 0;

  // Compile shaders off the main thread (KHR_parallel_shader_compile)
  // before the first frame, so showing the puppy never stalls the page.
  let compiled = false;
  let disposed = false;
  renderer
    .compileAsync(scene, camera)
    .catch(() => undefined)
    .then(() => {
      compiled = true;
      if (!disposed) renderer.render(scene, camera);
    });

  const render = () => {
    if (compiled) renderer.render(scene, camera);
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;

    const follow = 1 - Math.pow(0.0015, dt);
    current.x += (target.x - current.x) * follow;
    current.y += (target.y - current.y) * follow;

    if (!viewer) {
      if (idle < 1.2) {
        yaw += yawVelocity * dt;
        yawVelocity *= Math.pow(0.04, dt);
      } else {
        // Turn back towards the viewer by the shortest way.
        const front = Math.round(yaw / (Math.PI * 2)) * Math.PI * 2;
        yaw += (front - yaw) * (1 - Math.pow(0.02, dt));
        yawVelocity = 0;
      }
      idle += dt;
      puppy.rotation.y = yaw;
    }
    controls?.update(dt);

    head.rotation.y = current.x * 0.75;
    head.rotation.x = current.y * 0.4;
    head.rotation.z = -current.x * 0.12;
    bodyGroup.rotation.y = current.x * 0.22;
    for (const pupil of eyes) pupil.position.set(current.x * 0.06, -current.y * 0.05, 0);

    if (!reduced) {
      // Tail wag, faster when happy.
      const speed = happy ? 22 : 9;
      tail.rotation.z = Math.sin(time * speed) * (happy ? 0.6 : 0.35);
      // Breathing and ear sway.
      bodyGroup.scale.setScalar(1 + Math.sin(time * 2.4) * 0.012);
      ears.forEach((ear, index) => {
        const side = index === 0 ? -1 : 1;
        ear.rotation.z = side * (0.32 + Math.sin(time * 2.1 + index) * 0.05) - current.x * 0.25;
        ear.rotation.x = -current.y * 0.3;
      });
      // Little hops while happy.
      hop = happy ? Math.abs(Math.sin(time * 7)) * 0.16 : hop * 0.85;
      puppy.position.y = hop;
      shadow.scale.setScalar(1 - hop * 0.8);
      tongueMesh.scale.y = happy ? 0.09 : 0.05;
      tongueMesh.position.y = happy ? 0.06 : 0.12;

      // Blink.
      nextBlink -= dt;
      if (nextBlink <= 0) {
        blinkTimer = 0.14;
        nextBlink = 2.2 + Math.random() * 3.2;
      }
      if (blinkTimer > 0) blinkTimer -= dt;
      const lid = blinkTimer > 0 ? 0.12 : 1;
      for (const pupil of eyes) pupil.scale.y = lid;
    }

    render();
  };

  return {
    lookAt(x, y) {
      target = { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) };
      if (!running) {
        current = { ...target };
        head.rotation.set(current.y * 0.4, current.x * 0.75, -current.x * 0.12);
        render();
      }
    },
    setHappy(value) {
      happy = value;
    },
    setReducedMotion(value) {
      reduced = value;
      if (controls) controls.autoRotate = controls.autoRotate && !value;
    },
    spin(dx) {
      const delta = dx * 0.026;
      yaw += delta;
      yawVelocity = delta * 30;
      idle = 0;
      if (!running) {
        puppy.rotation.y = yaw;
        render();
      }
    },
    setWireframe(on) {
      for (const m of materials) {
        if (m instanceof MeshStandardMaterial) m.wireframe = on;
      }
      cheekMat.wireframe = on;
      shadow.visible = !on;
      render();
    },
    setAutoRotate(on) {
      if (controls) controls.autoRotate = on;
    },
    resetView() {
      if (!controls) return;
      camera.position.set(HOME.x, HOME.y, HOME.z);
      controls.target.set(0, 1.55, 0);
      controls.update();
      render();
    },
    stats() {
      let meshes = 0;
      let triangles = 0;
      let vertices = 0;
      puppy.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        const geometry = object.geometry as BufferGeometry;
        const count = geometry.index ? geometry.index.count : geometry.attributes.position.count;
        meshes += 1;
        triangles += count / 3;
        vertices += geometry.attributes.position.count;
      });
      return { meshes, triangles: Math.round(triangles), vertices };
    },
    resize(width, height) {
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
      render();
    },
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      cancelAnimationFrame(frame);
    },
    dispose() {
      disposed = true;
      running = false;
      cancelAnimationFrame(frame);
      controls?.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      shadowTexture.dispose();
      renderer.dispose();
    },
  };
}
