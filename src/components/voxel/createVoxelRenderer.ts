import {
  ACESFilmicToneMapping,
  CanvasTexture,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  PCFSoftShadowMap,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Texture,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

import {
  createDeskScene,
  detailedPalette,
  type FaceTexture,
  type ScenePart,
  type SurfaceKind,
} from "./deskModel";
import { clamp01, diveAt, easeInOutCubic, introAt, typeAt } from "./scrollPhases";
import {
  TERMINAL_COMMAND,
  TERMINAL_HELP,
  TERMINAL_INTRO,
  TERMINAL_PROMPT,
  terminalState,
} from "./terminalScript";

/* =========================================
   DESK SCENE RENDERER
   Scroll story (progress 0 → 1 through the stage):

   - Rest:  a detailed render of the workspace, seen
            almost head-on and slightly from above.
   - Type:  the terminal on the monitor types `help`.
   - Dive:  the camera pushes straight in; the chair
            and developer turn see-through and vanish
            as it passes, until the screen fills the
            view (the HTML CRT then takes over).

   Renders on demand only (scroll, resize, theme).
   Reduced motion: the detailed scene, no motion.
========================================= */

export type VoxelTheme = "light" | "dark";

/** Where the monitor screen appears on the canvas (CSS pixels). */
export interface ScreenRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface FrameInfo {
  screen: ScreenRect;
  /** 0–1 progress of the dive into the monitor. */
  dive: number;
}

export interface VoxelRendererOptions {
  theme: VoxelTheme;
  reducedMotion: boolean;
  /** Called after every rendered frame. */
  onFrame?: (info: FrameInfo) => void;
  /**
   * Fraction of the canvas height above the area the desk should
   * occupy at rest (the canvas itself fills the whole stage).
   */
  regionTop?: () => number;
  /**
   * Fraction of the canvas width kept free for a text column at
   * rest: positive = column on the right, negative = on the left.
   * The desk is framed in the remaining area and glides to the
   * centre during the intro phase.
   */
  regionText?: () => number;
  /** Fraction of the canvas height below the desk kept free at rest. */
  regionBottom?: () => number;
}

// Front face of the monitor screen in scene coordinates.
const SCREEN_MIN = { x: 16.56, y: 10.56 };
const SCREEN_MAX = { x: 23.44, y: 15.44 };
const SCREEN_Z = 8.56;

export interface VoxelRenderer {
  /** 0–1 scroll progress through the pinned stage. */
  setProgress(progress: number): void;
  setTheme(theme: VoxelTheme): void;
  resize(): void;
  /** Renders the first frame; resolves when it is on screen. */
  start(): Promise<void>;
  dispose(): void;
}

// Almost head-on, slightly from above and to the right.
const ELEVATION = (15 * Math.PI) / 180;
const BASE_AZIMUTH = (17 * Math.PI) / 180;

// Parts that turn see-through as the camera pushes past them.
const PASS_THROUGH = /^(chair|armrest|legs|shins|torso|arm-|hand|neck|head)/;

function hash(x: number, y: number, z: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

/* =========================================
   LIGHTING PER THEME
========================================= */

const lighting: Record<
  VoxelTheme,
  { sky: string; ground: string; hemi: number; sun: number; env: number; exposure: number; shadow: number }
> = {
  light: { sky: "#ffffff", ground: "#d8d4cb", hemi: 0.55, sun: 2.0, env: 0.6, exposure: 0.92, shadow: 0.18 },
  dark: { sky: "#b9d6e6", ground: "#121c2e", hemi: 0.55, sun: 1.5, env: 0.35, exposure: 0.85, shadow: 0.4 },
};

const surfaceSettings: Record<SurfaceKind, { roughness: number; metalness: number }> = {
  matte: { roughness: 0.9, metalness: 0 },
  plastic: { roughness: 0.42, metalness: 0 },
  fabric: { roughness: 0.96, metalness: 0 },
  metal: { roughness: 0.32, metalness: 0.85 },
  leaf: { roughness: 0.65, metalness: 0 },
  paper: { roughness: 0.85, metalness: 0 },
  ceramic: { roughness: 0.28, metalness: 0 },
};

/* =========================================
   GENERATED TEXTURES (original artwork)
========================================= */

function canvasTexture(
  width: number,
  height: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void
): Texture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext("2d");
  if (g) draw(g, width, height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Pixel font from the root layout (falls back to monospace). */
function pixelFont() {
  if (typeof document === "undefined") return "monospace";
  const family = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-brand-pixel")
    .trim();
  return family ? `${family}, monospace` : "monospace";
}

/** Draws the monitor terminal for a typing progress of 0–1. */
function drawTerminal(g: CanvasRenderingContext2D, w: number, h: number, progress = 0) {
  const { typed, helpShown } = terminalState(progress);
  const font = pixelFont();
  const size = Math.round(h / 17);
  const line = Math.round(size * 1.12);
  const left = Math.round(w * 0.06);
  let y = Math.round(h * 0.1);

  g.fillStyle = "#06120c";
  g.fillRect(0, 0, w, h);
  const glow = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.75);
  glow.addColorStop(0, "rgba(140,255,190,0.12)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, w, h);

  g.textBaseline = "top";
  g.font = `${size}px ${font}`;

  TERMINAL_INTRO.forEach((text, i) => {
    g.fillStyle = i === 0 ? "#c9ffe0" : "#7fd6a2";
    g.fillText(text, left, y);
    y += line;
  });
  y += line * 0.5;

  g.fillStyle = "#c9ffe0";
  const command = `${TERMINAL_PROMPT} ${TERMINAL_COMMAND.slice(0, typed)}`;
  g.fillText(command, left, y);
  if (helpShown === 0) {
    g.fillRect(left + g.measureText(command).width + size * 0.25, y + size * 0.1, size * 0.5, size * 0.85);
  }
  y += line * 1.3;

  if (helpShown > 0) {
    const boxTop = y - line * 0.35;
    let shown = 0;
    for (const group of TERMINAL_HELP) {
      if (shown++ >= helpShown) break;
      g.fillStyle = "#c9ffe0";
      g.fillText(group.group, left + size, y);
      y += line;
      for (const [cmd, desc] of group.rows) {
        if (shown++ >= helpShown) break;
        g.fillStyle = "#9ff0c0";
        g.fillText(cmd, left + size * 2, y);
        g.fillStyle = "#6fbf8f";
        g.fillText(desc, left + size * 8, y);
        y += line;
      }
    }
    g.strokeStyle = "rgba(160,255,200,0.55)";
    g.lineWidth = 2;
    g.strokeRect(left, boxTop, w - left * 2, y - boxTop + line * 0.1);
    y += line * 0.5;
    g.fillStyle = "#c9ffe0";
    g.fillText(TERMINAL_PROMPT, left, y);
  }

  // Scanlines.
  g.fillStyle = "rgba(0,0,0,0.22)";
  for (let sy = 0; sy < h; sy += 3) g.fillRect(0, sy, w, 1);
}

function drawPosterGeometric(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#f4f1ea";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#0f766e";
  g.beginPath();
  g.arc(w * 0.42, h * 0.38, w * 0.26, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#3d6fd6";
  g.beginPath();
  g.moveTo(w * 0.2, h * 0.78);
  g.lineTo(w * 0.62, h * 0.78);
  g.lineTo(w * 0.41, h * 0.5);
  g.closePath();
  g.fill();
  g.fillStyle = "#f2c94c";
  g.fillRect(w * 0.62, h * 0.18, w * 0.18, w * 0.18);
  g.fillStyle = "#1b1b1f";
  g.font = "800 34px system-ui, sans-serif";
  g.fillText("BUILD", w * 0.12, h * 0.9);
  g.font = "500 20px system-ui, sans-serif";
  g.fillText("SHIP · REPEAT", w * 0.12, h * 0.96);
}

function drawPosterLandscape(g: CanvasRenderingContext2D, w: number, h: number) {
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#f7a76c");
  sky.addColorStop(0.6, "#f3c6c9");
  sky.addColorStop(1, "#c9b6f2");
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#fff3d6";
  g.beginPath();
  g.arc(w * 0.66, h * 0.42, w * 0.11, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#5b4a8a";
  g.beginPath();
  g.moveTo(0, h);
  g.lineTo(w * 0.28, h * 0.5);
  g.lineTo(w * 0.52, h * 0.78);
  g.lineTo(w * 0.78, h * 0.46);
  g.lineTo(w, h * 0.7);
  g.lineTo(w, h);
  g.closePath();
  g.fill();
}

function drawCorkboard(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#b98a5a";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = `rgba(${i % 2 ? "90,60,30" : "235,200,150"},${0.12 + (i % 5) * 0.03})`;
    g.fillRect(hash(i, 1, 2) * w, hash(2, i, 1) * h, 2, 2);
  }
  const notes: Array<[number, number, string, number]> = [
    [0.1, 0.12, "#f6e27a", -0.08],
    [0.45, 0.08, "#a9cdf2", 0.06],
    [0.7, 0.35, "#f5b4c6", -0.05],
    [0.18, 0.52, "#b9e2a8", 0.07],
    [0.5, 0.58, "#f6e27a", -0.04],
  ];
  for (const [x, y, color, r] of notes) {
    g.save();
    g.translate(x * w + 50, y * h + 50);
    g.rotate(r);
    g.fillStyle = "rgba(0,0,0,0.18)";
    g.fillRect(-46, -42, 100, 100);
    g.fillStyle = color;
    g.fillRect(-50, -50, 100, 100);
    g.strokeStyle = "rgba(40,40,60,0.55)";
    g.lineWidth = 3;
    for (let l = 0; l < 3; l++) {
      g.beginPath();
      g.moveTo(-34, -24 + l * 20);
      g.lineTo(22 - l * 8, -24 + l * 20);
      g.stroke();
    }
    g.fillStyle = "#d94848";
    g.beginPath();
    g.arc(0, -42, 5, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
}

const textureDrawers: Record<FaceTexture, [number, number, (g: CanvasRenderingContext2D, w: number, h: number) => void]> = {
  screen: [768, 544, (g, w, h) => drawTerminal(g, w, h, 0)],
  poster1: [256, 320, drawPosterGeometric],
  poster2: [320, 160, drawPosterLandscape],
  cork: [512, 384, drawCorkboard],
};

/* =========================================
   RENDERER
========================================= */

export function createVoxelRenderer(
  canvas: HTMLCanvasElement,
  options: VoxelRendererOptions
): VoxelRenderer {
  const desk = createDeskScene();
  const { center, parts } = desk;

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  // Phones and tablets: cap the pixel ratio; the scene is mostly flat
  // colour, so 1.5x looks the same and renders far fewer pixels.
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2));
  // Reading shader logs forces the driver to finish each compile
  // synchronously (~1 s on load). Keep it for development only.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  // The desk is static: redraw the shadow map only when a shadow caster
  // or the lighting changes, not on every scroll frame.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  let castingPass = true;
  let compiled = false;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const roomEnvironment = new RoomEnvironment();
  const environment = pmrem.fromScene(roomEnvironment, 0.04).texture;
  scene.environment = environment;
  // The source scene is only needed to bake the environment map.
  roomEnvironment.dispose?.();

  /* ---------- Camera ---------- */
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 400);
  const sceneTarget = new Vector3(center.x, center.y - 1, center.z);
  const screenCenter = new Vector3(
    (SCREEN_MIN.x + SCREEN_MAX.x) / 2,
    (SCREEN_MIN.y + SCREEN_MAX.y) / 2,
    SCREEN_Z
  );
  const target = sceneTarget.clone();
  const CAMERA_DISTANCE = 120;
  let viewHalf = 20;
  let viewAspect = 1.6;
  let restShift = 0;
  let restShiftX = 0;

  /* ---------- Terminal texture (redrawn while typing) ---------- */
  let terminalCanvas: HTMLCanvasElement | null = null;
  let terminalTexture: Texture | null = null;
  let terminalKey = "";

  function updateTerminal(force = false) {
    if (!terminalCanvas || !terminalTexture) return;
    const value = options.reducedMotion ? 1 : typeAt(progress);
    const { typed, helpShown } = terminalState(value);
    const key = `${typed}-${helpShown}`;
    if (!force && key === terminalKey) return;
    terminalKey = key;
    const g = terminalCanvas.getContext("2d");
    if (!g) return;
    drawTerminal(g, terminalCanvas.width, terminalCanvas.height, value);
    terminalTexture.needsUpdate = true;
  }

  /* ---------- See-through parts ---------- */
  const passMaterials: MeshStandardMaterial[] = [];
  const passMeshes: Mesh[] = [];

  /* ---------- Lights ---------- */
  const hemi = new HemisphereLight();
  const sun = new DirectionalLight();
  sun.position.set(center.x - 22, 58, center.z + 42);
  sun.target.position.copy(target);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.05;
  sun.shadow.radius = 4;
  scene.add(hemi, sun, sun.target);

  /* ---------- Ground shadow ---------- */
  const shadowMaterial = new ShadowMaterial({ opacity: 0.16 });
  const ground = new Mesh(new PlaneGeometry(200, 200), shadowMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(center.x, -0.5, center.z);
  ground.receiveShadow = true;
  scene.add(ground);


  /* ---------- Detailed scene ---------- */
  const detailed = new Group();
  scene.add(detailed);
  const geometries: BufferGeometry[] = [];
  const textures: Texture[] = [];
  const materials = new Map<string, MeshStandardMaterial>();

  const solidCells = new Set<string>();
  for (const p of parts) {
    if (p.slab || p.shape !== "box") continue;
    for (let x = p.x[0]; x <= p.x[1]; x++)
      for (let y = p.y[0]; y <= p.y[1]; y++)
        for (let z = p.z[0]; z <= p.z[1]; z++) solidCells.add(`${x},${y},${z}`);
  }

  function materialFor(p: ScenePart, texture?: Texture) {
    const passThrough = PASS_THROUGH.test(p.id);
    const cacheKey = texture
      ? `${p.id}-tex`
      : `${passThrough ? "pass-" : ""}${p.color}-${p.surface}`;
    let material = materials.get(cacheKey);
    if (!material) {
      material = new MeshStandardMaterial({
        color: texture ? "#ffffff" : detailedPalette[p.color],
        ...surfaceSettings[p.surface],
        map: texture ?? null,
      });
      if (passThrough) {
        material.transparent = true;
        passMaterials.push(material);
      }
      if (texture && p.texture?.kind === "screen") {
        material.emissive = new Color("#ffffff");
        material.emissiveMap = texture;
        material.emissiveIntensity = 0.9;
        material.roughness = 0.2;
      }
      materials.set(cacheKey, material);
    }
    return material;
  }

  function addMesh(geometry: BufferGeometry, material: MeshStandardMaterial, x: number, y: number, z: number) {
    geometries.push(geometry);
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    detailed.add(mesh);
    if (material.transparent) passMeshes.push(mesh);
    return mesh;
  }

  for (const p of parts) {

    const sx = p.x[1] - p.x[0] + 1;
    const sy = p.y[1] - p.y[0] + 1;
    const sz = p.z[1] - p.z[0] + 1;
    const cx = (p.x[0] + p.x[1]) / 2;
    const cy = (p.y[0] + p.y[1]) / 2;
    const cz = (p.z[0] + p.z[1]) / 2;

    if (p.shape === "ellipsoid") {
      // Foliage: a cluster of overlapping spheres.
      const material = materialFor(p);
      for (let i = 0; i < 9; i++) {
        const r = 0.9 + hash(i, 3, 7) * 0.7;
        const geometry = new SphereGeometry(r, 14, 10);
        addMesh(
          geometry,
          i % 3 === 0 ? materialFor({ ...p, color: "leafDark" }) : material,
          cx + (hash(i, 1, 9) - 0.5) * (sx - r),
          cy + (hash(9, i, 2) - 0.5) * (sy - r) + 0.2,
          cz + (hash(4, 6, i) - 0.5) * (sz - r)
        );
      }
      continue;
    }

    if (p.slab) {
      const axis = p.slab;
      const thickness = 0.1;
      // On a solid surface's own layer → sit on its outer face;
      // otherwise rest against the surface behind it.
      const insideSolid = solidCells.has(`${p.x[0]},${p.y[0]},${p.z[0]}`);
      const offset = (axis === "+x" ? (insideSolid ? p.x[1] + 0.5 : p.x[0] - 0.5) :
        axis === "+y" ? (insideSolid ? p.y[1] + 0.5 : p.y[0] - 0.5) :
          (insideSolid ? p.z[1] + 0.5 : p.z[0] - 0.5)) + thickness / 2 + 0.005;

      const inset = p.texture ? 0.12 : 0;
      const w = axis === "+x" ? sz - inset : sx - inset;
      const h = axis === "+y" ? sz - inset : sy - inset;

      if (p.texture) {
        const [tw, th, draw] = textureDrawers[p.texture.kind];
        const texture = canvasTexture(tw, th, draw);
        textures.push(texture);
        if (p.texture.kind === "screen") {
          terminalTexture = texture;
          terminalCanvas = (texture as CanvasTexture).image as HTMLCanvasElement;
        }
        // In front of any frame or face it sits on.
        const front = offset + thickness / 2 + 0.01;
        const geometry = new PlaneGeometry(w, h);
        const mesh = addMesh(
          geometry,
          materialFor(p, texture),
          axis === "+x" ? front : cx,
          axis === "+y" ? front : cy,
          axis === "+z" ? front : cz
        );
        if (axis === "+x") mesh.rotation.y = Math.PI / 2;
        mesh.castShadow = false;
        continue;
      }

      const dims: [number, number, number] =
        axis === "+x" ? [thickness, sy, sz] : axis === "+y" ? [sx, thickness, sz] : [sx, sy, thickness];
      const geometry = new RoundedBoxGeometry(...dims, 2, Math.min(p.radius ?? 0.04, thickness / 2 - 0.001));
      addMesh(
        geometry,
        materialFor(p),
        axis === "+x" ? offset : cx,
        axis === "+y" ? offset : cy,
        axis === "+z" ? offset : cz
      );
      continue;
    }

    const radius = Math.min(p.radius ?? 0.1, Math.min(sx, sy, sz) / 2 - 0.001);
    addMesh(new RoundedBoxGeometry(sx, sy, sz, 2, radius), materialFor(p), cx, cy, cz);
  }

  let theme: VoxelTheme = options.theme;
  let progress = 0;
  let frameId = 0;
  let disposed = false;

  function applyLighting() {
    const l = lighting[theme];
    hemi.color.set(l.sky);
    hemi.groundColor.set(l.ground);
    hemi.intensity = l.hemi;
    sun.intensity = l.sun;
    scene.environmentIntensity = l.env;
    renderer.toneMappingExposure = l.exposure;
    shadowMaterial.opacity = l.shadow;
  }

  function placeCamera(azimuth: number, elevation = ELEVATION) {
    const distance = CAMERA_DISTANCE;
    camera.position.set(
      target.x + Math.sin(azimuth) * Math.cos(elevation) * distance,
      target.y + Math.sin(elevation) * distance,
      target.z + Math.cos(azimuth) * Math.cos(elevation) * distance
    );
    camera.lookAt(target);
    camera.updateMatrixWorld();
  }

  function fitCamera() {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    const aspect = width / height;
    target.copy(sceneTarget);
    placeCamera(BASE_AZIMUTH);

    const xs: number[] = [];
    const ys: number[] = [];
    for (const x of [desk.min.x - 0.5, desk.max.x + 0.5])
      for (const y of [desk.min.y - 0.5, desk.max.y + 0.5])
        for (const z of [desk.min.z - 0.5, desk.max.z + 0.5]) {
          const p = new Vector3(x, y, z).applyMatrix4(camera.matrixWorldInverse);
          xs.push(p.x);
          ys.push(p.y);
        }

    const halfWidth = (Math.max(...xs) - Math.min(...xs)) / 2;
    const halfHeight = (Math.max(...ys) - Math.min(...ys)) / 2;
    // Fit the desk into the lower region of the full-stage canvas,
    // then shift the frustum so it sits there at rest.
    const regionTop = Math.min(0.6, Math.max(0, options.regionTop?.() ?? 0));
    const regionText = Math.min(0.6, Math.max(-0.6, options.regionText?.() ?? 0));
    const textShare = Math.abs(regionText);
    const regionBottom = Math.min(0.4, Math.max(0, options.regionBottom?.() ?? 0));
    const regionShare = 1 - regionTop - regionBottom;
    const regionAspect = (width * (1 - textShare)) / (height * regionShare);
    // Extra margin when sharing the stage with the text column.
    const margin = textShare > 0 ? 1.16 : 1.04;
    const regionHalf = Math.max(halfHeight, halfWidth / regionAspect) * margin;
    const half = regionHalf / regionShare;
    viewHalf = half;
    viewAspect = aspect;
    // Shift the frustum so the desk sits between the top and
    // bottom bands (half-units per share of the canvas height).
    restShift = (regionTop - regionBottom) * half;
    // Moving the frustum right moves the desk left (text on the
    // right) and vice versa, into the centre of the free area.
    restShiftX = regionText * half * aspect;
    camera.top = half + restShift;
    camera.bottom = -half + restShift;
    camera.left = -half * aspect + restShiftX;
    camera.right = half * aspect + restShiftX;
    camera.updateProjectionMatrix();
  }

  function render() {
    // Nothing draws until the shaders are compiled (see start()).
    if (disposed || !compiled) return;

    const motion = !options.reducedMotion;

    updateTerminal();

    // Push straight in: turn to face the monitor during the first
    // 60% of the dive, then zoom until the screen fills the view.
    const dive = motion ? diveAt(progress) : 0;
    const turn = easeInOutCubic(clamp01(dive / 0.6));
    const azimuth = BASE_AZIMUTH * (1 - turn);
    const elevation = ELEVATION * (1 - turn);

    target.lerpVectors(sceneTarget, screenCenter, turn);
    placeCamera(azimuth, elevation);

    const screenWidth = SCREEN_MAX.x - SCREEN_MIN.x;
    const screenHeight = SCREEN_MAX.y - SCREEN_MIN.y;
    const zoomEnd = Math.max((2 * viewHalf) / screenHeight, (2 * viewHalf * viewAspect) / screenWidth) * 1.06;
    camera.zoom = Math.pow(zoomEnd, dive);
    // Centre the monitor by the time the camera faces it head-on.
    // (Frustum offsets scale with the zoom, so they must reach zero
    // with the turn, not at the end of the dive.)
    const shift = restShift * (1 - turn);
    camera.top = viewHalf + shift;
    camera.bottom = -viewHalf + shift;
    // Glide from the text column side to the centre during the intro.
    const shiftX = restShiftX * (1 - (motion ? introAt(progress) : 0)) * (1 - turn);
    camera.left = -viewHalf * viewAspect + shiftX;
    camera.right = viewHalf * viewAspect + shiftX;

    // The chair and developer turn see-through as the camera passes.
    const passOpacity = 1 - clamp01((dive - 0.12) / 0.3);
    for (const material of passMaterials) material.opacity = passOpacity;
    const cast = passOpacity > 0.6;
    if (cast !== castingPass) {
      castingPass = cast;
      renderer.shadowMap.needsUpdate = true;
    }
    for (const mesh of passMeshes) {
      mesh.visible = passOpacity > 0.01;
      mesh.castShadow = cast;
    }

    // Once they are gone, clear anything else between the camera
    // and the monitor. Nothing is nearer than ~104 units.
    const clipThrough = clamp01((dive - 0.42) / 0.18);
    camera.near = clipThrough > 0
      ? 104 + clipThrough * (CAMERA_DISTANCE - 0.7 - 104)
      : 0.1;
    camera.updateProjectionMatrix();

    renderer.render(scene, camera);

    if (options.onFrame) {
      const width = canvas.clientWidth || 1;
      const heightPx = canvas.clientHeight || 1;
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      for (const x of [SCREEN_MIN.x, SCREEN_MAX.x]) {
        for (const y of [SCREEN_MIN.y, SCREEN_MAX.y]) {
          const p = new Vector3(x, y, SCREEN_Z).project(camera);
          const px = ((p.x + 1) / 2) * width;
          const py = ((1 - p.y) / 2) * heightPx;
          minX = Math.min(minX, px);
          minY = Math.min(minY, py);
          maxX = Math.max(maxX, px);
          maxY = Math.max(maxY, py);
        }
      }

      options.onFrame({
        screen: { left: minX, top: minY, width: maxX - minX, height: maxY - minY },
        dive,
      });
    }
  }

  function scheduleRender() {
    if (frameId || disposed) return;
    frameId = requestAnimationFrame(() => {
      frameId = 0;
      render();
    });
  }

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    fitCamera();
    scheduleRender();
  }

  applyLighting();
  if (typeof document !== "undefined" && document.fonts) {
    void document.fonts.load(`32px ${pixelFont()}`).then(() => {
      if (disposed) return;
      updateTerminal(true);
      scheduleRender();
    });
  }

  return {
    setProgress(value) {
      const next = clamp01(value);
      if (Math.abs(next - progress) < 0.0005) return;
      progress = next;
      scheduleRender();
    },
    setTheme(next) {
      if (next === theme) return;
      theme = next;
      applyLighting();
      renderer.shadowMap.needsUpdate = true;
      scheduleRender();
    },
    resize,
    start() {
      resize();
      // Compile every shader before the first frame. compileAsync uses
      // KHR_parallel_shader_compile where available, so the GPU driver
      // compiles off the main thread; a synchronous first render() froze
      // the page for ~2 s while it linked each program.
      return renderer
        .compileAsync(scene, camera)
        .catch(() => undefined)
        .then(
          () =>
            new Promise<void>((resolve) => {
              compiled = true;
              requestAnimationFrame(() => {
                if (!disposed) render();
                resolve();
              });
            })
        );
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      geometries.forEach((g) => g.dispose());
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
      shadowMaterial.dispose();
      ground.geometry.dispose();
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
