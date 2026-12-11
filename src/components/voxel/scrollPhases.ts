/* =========================================
   SCROLL PHASES (stage progress 0 → 1)
   Shared by the 3D renderer and HomeStage, kept
   separate so HomeStage does not import three.js.

   intro: the side text column leaves and the desk
          glides from its column to the centre
   type:  the terminal on the monitor types `help`
   dive:  the camera pushes straight in until the
          monitor screen fills the viewport (the
          chair and developer turn see-through)
   reel:  the CRT session (whoami → trace → deploy)
   fade:  the CRT fades to black (the pixel
          statement section continues from black)
========================================= */

export const PHASES = {
  intro: [0.02, 0.14],
  type: [0.04, 0.3],
  dive: [0.06, 0.46],
  reel: [0.5, 0.86],
  fade: [0.88, 0.99],
} as const;

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

function phase(progress: number, [from, to]: readonly [number, number]) {
  return clamp01((progress - from) / (to - from));
}

/** Eased progress of the intro (text leaves, desk recentres). */
export function introAt(progress: number): number {
  return easeInOutCubic(phase(progress, PHASES.intro));
}

/** Linear typing progress of the monitor terminal. */
export function typeAt(progress: number): number {
  return phase(progress, PHASES.type);
}

/** Eased progress of the push into the monitor. */
export function diveAt(progress: number): number {
  return easeInOutCubic(phase(progress, PHASES.dive));
}

/** Linear progress through the projects reel. */
export function reelAt(progress: number): number {
  return phase(progress, PHASES.reel);
}

/** Fade of the CRT to black at the end of the stage. */
export function fadeAt(progress: number): number {
  return easeInOutCubic(phase(progress, PHASES.fade));
}
