/* =========================================
   DESK SCENE MODEL
   An original developer workspace described once as
   a list of parts. The same parts produce:

   - a detailed version (rounded meshes, materials,
     textures) shown when the page loads, and
   - a voxel version (unit cubes) that the scene turns
     into while scrolling.

   Coordinates: x → right, y → up, z → towards the
   viewer. A voxel at (x, y, z) fills x ± 0.5 etc.
   Ranges are inclusive. Pure data: no three.js.
========================================= */

export type SceneColor =
  | "wall"
  | "wallTrim"
  | "desk"
  | "deskEdge"
  | "cabinet"
  | "drawer"
  | "handle"
  | "monitor"
  | "screen"
  | "code1"
  | "code2"
  | "code3"
  | "keyboard"
  | "key"
  | "chair"
  | "chairDark"
  | "metal"
  | "pot"
  | "leaf"
  | "leafDark"
  | "mug"
  | "noteYellow"
  | "notePink"
  | "noteBlue"
  | "noteGreen"
  | "poster1"
  | "poster2"
  | "posterFrame"
  | "cork"
  | "book1"
  | "book2"
  | "book3"
  | "lamp"
  | "lampHead"
  | "paper"
  | "hoodie"
  | "hair"
  | "skin"
  | "pants";

/** Material family used by the detailed render. */
export type SurfaceKind =
  | "matte"
  | "plastic"
  | "fabric"
  | "metal"
  | "leaf"
  | "paper"
  | "ceramic";

/** Textured face for screens, posters and the corkboard. */
export type FaceTexture = "screen" | "poster1" | "poster2" | "cork";

export type Range = [number, number];

export interface ScenePart {
  id: string;
  shape: "box" | "ellipsoid";
  x: Range;
  y: Range;
  z: Range;
  color: SceneColor;
  surface: SurfaceKind;
  /** Corner radius of the detailed mesh (scene units). */
  radius?: number;
  /** Textured face shown on the detailed mesh. */
  texture?: { kind: FaceTexture; face: "+x" | "+z" };
  /** Detailed render draws a thin plate on this face instead of a block. */
  slab?: "+x" | "+y" | "+z";
}

export interface SceneBounds {
  min: { x: number; y: number; z: number };
  max: { x: number; y: number; z: number };
  center: { x: number; y: number; z: number };
}

export interface DeskScene extends SceneBounds {
  parts: ScenePart[];
}

/* =========================================
   PARTS
========================================= */

function part(
  id: string,
  x: Range,
  y: Range,
  z: Range,
  color: SceneColor,
  surface: SurfaceKind,
  extra: Partial<ScenePart> = {}
): ScenePart {
  return { id, shape: "box", x, y, z, color, surface, ...extra };
}

function createParts(): ScenePart[] {
  const parts: ScenePart[] = [
    // Partition walls (back + left) with a soft top trim.
    part("wall-back", [2, 37], [0, 16], [2, 2], "wall", "fabric", { radius: 0.35 }),
    part("wall-left", [2, 2], [0, 16], [3, 24], "wall", "fabric", { radius: 0.35 }),
    part("trim-back", [2, 37], [17, 17], [2, 2], "wallTrim", "plastic", { radius: 0.4 }),
    part("trim-left", [2, 2], [17, 17], [3, 24], "wallTrim", "plastic", { radius: 0.4 }),

    // L-shaped desk top with a darker front edge.
    part("desk-main", [3, 36], [8, 8], [3, 10], "desk", "plastic", { radius: 0.3 }),
    part("desk-wing", [3, 10], [8, 8], [11, 22], "desk", "plastic", { radius: 0.3 }),
    part("desk-edge-main", [11, 36], [8, 8], [11, 11], "deskEdge", "plastic", { radius: 0.3 }),
    part("desk-edge-wing", [11, 11], [8, 8], [12, 22], "deskEdge", "plastic", { radius: 0.3 }),

    // Right drawer cabinet with seams and handles.
    part("cabinet-right", [29, 36], [0, 7], [3, 10], "cabinet", "plastic", { radius: 0.3 }),
    part("seam-r1", [29, 36], [2, 2], [10, 10], "drawer", "matte", { radius: 0.05, slab: "+z" }),
    part("seam-r2", [29, 36], [5, 5], [10, 10], "drawer", "matte", { radius: 0.05, slab: "+z" }),
    part("handle-r1", [32, 33], [3, 3], [11, 11], "handle", "metal", { radius: 0.2 }),
    part("handle-r2", [32, 33], [6, 6], [11, 11], "handle", "metal", { radius: 0.2 }),

    // Left pedestal under the wing (front faces +x).
    part("cabinet-left", [3, 9], [0, 7], [15, 22], "cabinet", "plastic", { radius: 0.3 }),
    part("seam-l1", [9, 9], [2, 2], [15, 22], "drawer", "matte", { radius: 0.05, slab: "+x" }),
    part("seam-l2", [9, 9], [5, 5], [15, 22], "drawer", "matte", { radius: 0.05, slab: "+x" }),
    part("handle-l1", [10, 10], [3, 3], [18, 19], "handle", "metal", { radius: 0.2 }),
    part("handle-l2", [10, 10], [6, 6], [18, 19], "handle", "metal", { radius: 0.2 }),

    // Retro monitor and base unit.
    part("monitor", [16, 24], [10, 16], [4, 8], "monitor", "plastic", { radius: 0.9 }),
    part("monitor-base", [17, 23], [9, 9], [4, 8], "monitor", "plastic", { radius: 0.4 }),
    part("screen", [17, 23], [11, 15], [8, 8], "screen", "plastic", {
      radius: 0.3,
      slab: "+z",
      texture: { kind: "screen", face: "+z" },
    }),

    // Keyboard and mouse.
    part("keyboard", [16, 24], [9, 9], [10, 11], "keyboard", "plastic", { radius: 0.25 }),
    part("mouse", [26, 26], [9, 9], [10, 10], "keyboard", "plastic", { radius: 0.45 }),

    // Mug.
    part("mug", [27, 28], [9, 10], [6, 7], "mug", "ceramic", { radius: 0.6 }),

    // Plant: pot + leafy crown.
    part("pot", [34, 36], [9, 10], [8, 10], "pot", "ceramic", { radius: 0.5 }),
    { id: "leaves", shape: "ellipsoid", x: [33, 37], y: [11, 14], z: [7, 11], color: "leaf", surface: "leaf" },

    // Corkboard with pinned notes on the back wall.
    part("cork", [25, 33], [10, 16], [3, 3], "cork", "matte", {
      radius: 0.2,
      slab: "+z",
      texture: { kind: "cork", face: "+z" },
    }),

    // Sticky notes on the back wall.
    part("note-w1", [6, 7], [12, 13], [3, 3], "noteYellow", "paper", { radius: 0.05, slab: "+z" }),
    part("note-w2", [9, 10], [13, 14], [3, 3], "notePink", "paper", { radius: 0.05, slab: "+z" }),
    part("note-w3", [12, 13], [11, 12], [3, 3], "noteBlue", "paper", { radius: 0.05, slab: "+z" }),

    // Framed posters on the left wall (facing +x).
    part("poster-frame-1", [3, 3], [10, 15], [8, 13], "posterFrame", "matte", { radius: 0.15, slab: "+x" }),
    part("poster-1", [3, 3], [11, 14], [9, 12], "poster1", "paper", {
      radius: 0.05,
      slab: "+x",
      texture: { kind: "poster1", face: "+x" },
    }),
    part("poster-frame-2", [3, 3], [11, 14], [16, 20], "posterFrame", "matte", { radius: 0.15, slab: "+x" }),
    part("poster-2", [3, 3], [12, 13], [17, 19], "poster2", "paper", {
      radius: 0.05,
      slab: "+x",
      texture: { kind: "poster2", face: "+x" },
    }),

    // Books, lamp and papers on the desk wing.
    part("book-1", [4, 5], [9, 12], [12, 12], "book1", "paper", { radius: 0.15 }),
    part("book-2", [4, 5], [9, 11], [13, 13], "book2", "paper", { radius: 0.15 }),
    part("book-3", [4, 5], [9, 13], [14, 14], "book3", "paper", { radius: 0.15 }),
    part("lamp-base", [4, 5], [9, 9], [19, 20], "lamp", "metal", { radius: 0.4 }),
    part("lamp-arm", [5, 5], [10, 13], [19, 19], "lamp", "metal", { radius: 0.35 }),
    part("lamp-head", [5, 7], [14, 14], [18, 20], "lampHead", "ceramic", { radius: 0.45 }),
    part("papers", [7, 9], [9, 9], [16, 18], "paper", "paper", { radius: 0.05, slab: "+y" }),

    // Office chair (backrest faces the viewer).
    part("chair-seat", [17, 23], [5, 6], [14, 19], "chair", "fabric", { radius: 0.7 }),
    part("chair-back", [17, 23], [7, 13], [19, 20], "chair", "fabric", { radius: 0.8 }),
    part("armrest-l", [16, 16], [7, 8], [15, 18], "chairDark", "plastic", { radius: 0.4 }),
    part("armrest-r", [24, 24], [7, 8], [15, 18], "chairDark", "plastic", { radius: 0.4 }),
    part("chair-pole", [20, 20], [1, 4], [17, 17], "metal", "metal", { radius: 0.4 }),
    part("chair-base-x", [17, 23], [0, 0], [17, 17], "chairDark", "plastic", { radius: 0.4 }),
    part("chair-base-z", [20, 20], [0, 0], [14, 20], "chairDark", "plastic", { radius: 0.4 }),

    // An original developer at work, seen from behind.
    part("legs-l", [18, 19], [7, 7], [12, 16], "pants", "fabric", { radius: 0.45 }),
    part("legs-r", [21, 22], [7, 7], [12, 16], "pants", "fabric", { radius: 0.45 }),
    part("shins-l", [18, 19], [1, 6], [12, 12], "pants", "fabric", { radius: 0.45 }),
    part("shins-r", [21, 22], [1, 6], [12, 12], "pants", "fabric", { radius: 0.45 }),
    part("torso", [18, 22], [8, 13], [15, 18], "hoodie", "fabric", { radius: 1.1 }),
    part("arm-l", [17, 17], [9, 11], [12, 16], "hoodie", "fabric", { radius: 0.45 }),
    part("arm-r", [23, 23], [9, 11], [12, 16], "hoodie", "fabric", { radius: 0.45 }),
    part("hand-l", [17, 17], [9, 9], [11, 11], "skin", "matte", { radius: 0.45 }),
    part("hand-r", [23, 23], [9, 9], [11, 11], "skin", "matte", { radius: 0.45 }),
    part("neck", [20, 20], [14, 14], [16, 16], "skin", "matte", { radius: 0.4 }),
    part("head", [19, 21], [15, 17], [15, 17], "hair", "matte", { radius: 1.3 }),
  ];

  return parts;
}

/* =========================================
   PUBLIC API
========================================= */

export function createDeskScene(): DeskScene {
  const parts = createParts();

  const min = { x: Infinity, y: Infinity, z: Infinity };
  const max = { x: -Infinity, y: -Infinity, z: -Infinity };

  // Bounds of every drawn part, in grid units.
  for (const p of parts) {
    min.x = Math.min(min.x, p.x[0]);
    min.y = Math.min(min.y, p.y[0]);
    min.z = Math.min(min.z, p.z[0]);
    max.x = Math.max(max.x, p.x[1]);
    max.y = Math.max(max.y, p.y[1]);
    max.z = Math.max(max.z, p.z[1]);
  }

  return {
    parts,
    min,
    max,
    center: { x: (min.x + max.x) / 2, y: (min.y + max.y) / 2, z: (min.z + max.z) / 2 },
  };
}

/* =========================================
   PALETTES
   detailed: realistic product colours for the render.
========================================= */

export type ScenePalette = Record<SceneColor, string>;

export const detailedPalette: ScenePalette = {
  wall: "#a9a8ad",
  wallTrim: "#8f8e94",
  desk: "#eceef0",
  deskEdge: "#d7d9dc",
  cabinet: "#cfd1d4",
  drawer: "#a7a9ad",
  handle: "#8c8f94",
  monitor: "#f1ede4",
  screen: "#0f1512",
  code1: "#7cf0a8",
  code2: "#7cf0a8",
  code3: "#7cf0a8",
  keyboard: "#e9e5dc",
  key: "#d7d2c7",
  chair: "#e8622c",
  chairDark: "#2c2d31",
  metal: "#a4a7ad",
  pot: "#d9895f",
  leaf: "#3f8f53",
  leafDark: "#2f7442",
  mug: "#7fd67f",
  noteYellow: "#f6e27a",
  notePink: "#f5b4c6",
  noteBlue: "#a9cdf2",
  noteGreen: "#b9e2a8",
  poster1: "#f4f1ea",
  poster2: "#f4f1ea",
  posterFrame: "#2a2b2f",
  cork: "#b98a5a",
  book1: "#3d6fd6",
  book2: "#f2c94c",
  book3: "#e05d5d",
  lamp: "#e9eaec",
  lampHead: "#f4f4f2",
  paper: "#fbfbf8",
  hoodie: "#2f3036",
  hair: "#1f1a17",
  skin: "#d9a782",
  pants: "#252a33",
};
