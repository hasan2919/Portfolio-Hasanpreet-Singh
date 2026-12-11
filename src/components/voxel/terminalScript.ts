/* =========================================
   MONITOR TERMINAL SCRIPT
   Original copy shown on the desk monitor, shared
   by the 3D screen texture and the HTML overlay so
   both show the same text. No three.js import.
========================================= */

export const TERMINAL_PROMPT = "hs:~$";

/** Lines shown before the command is typed. */
export const TERMINAL_INTRO = [
  "HS-OS v2.0  ·  Hasanpreet Singh",
  "Full-stack engineer. Web, Android & iOS.",
  "Type a command, or just keep scrolling.",
];

/** The command that types itself while scrolling. */
export const TERMINAL_COMMAND = "help";

/** Command reference printed after `help`. */
export const TERMINAL_HELP: Array<{ group: string; rows: Array<[string, string]> }> = [
  {
    group: "WORK",
    rows: [
      ["projects", "Selected case studies"],
      ["reel", "Play the project tape"],
    ],
  },
  {
    group: "ABOUT",
    rows: [
      ["whoami", "Who builds this"],
      ["stack", "Tools of the trade"],
    ],
  },
  {
    group: "CONTACT",
    rows: [
      ["hire", "Open a channel"],
      ["resume", "Printable CV"],
    ],
  },
];

/**
 * How much of the script is visible for a typing progress of 0–1:
 * the command types character by character, then the reference
 * appears line by line.
 */
export function terminalState(progress: number) {
  const commandShare = 0.45;
  const typed = Math.round(
    Math.min(1, progress / commandShare) * TERMINAL_COMMAND.length
  );
  const helpRows = TERMINAL_HELP.reduce((n, g) => n + 1 + g.rows.length, 0);
  const helpShown =
    progress <= commandShare
      ? 0
      : Math.round(((progress - commandShare) / (1 - commandShare)) * helpRows);

  return { typed, helpShown, helpRows };
}
