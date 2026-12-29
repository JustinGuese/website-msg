export interface Placement {
  x: number;
  y: number;
  z: number;
  scale: number;
  tilt: number;
  turn: number;
  /** Radians per second; 0 means a gentle sway instead of a full turn. */
  spin: number;
  dim: number;
}

const base: Placement = { x: 0, y: 0, z: 0, scale: 1, tilt: 0, turn: 0, spin: 0, dim: 1 };

/**
 * Where each scene state sits on screen. Order:
 * 0 summit, 1 strata, 2 funnel, 3 lattice, 4 perimeter, 5 orbits,
 * 6 horizon (behind the reading sections), 7 summit again (contact),
 * 8 software modules, 9 market surface.
 */
export function placements(narrow: boolean, halfWidth: number): Placement[] {
  // Capability shapes sit beside the text on wide screens and above it on narrow ones.
  const side: Placement = narrow
    ? { ...base, y: 1.55, scale: Math.min(0.72, halfWidth / 3.2), dim: 0.95 }
    : { ...base, x: halfWidth * 0.43, scale: Math.min(1, halfWidth / 7) };
  const list: Partial<Placement>[] = narrow
    ? [
        { y: -1.5, z: -2.5, scale: 0.8, tilt: 0.14, turn: -0.25, dim: 0.8 },
        { tilt: 0.42, spin: 0.14 },
        { tilt: 0.3, spin: 0.22 },
        { tilt: 0.45, spin: 0.14 },
        { tilt: 0.2, spin: 0.12 },
        { tilt: 0.35, spin: 0.18 },
        { y: -0.4, tilt: 0.12, dim: 0.34 },
        { y: -1.2, z: -2.5, scale: 0.8, tilt: 0.14, dim: 0.7 },
        { tilt: 0.1, turn: -0.55 },
        { tilt: 0.5, turn: -0.5 },
      ]
    : [
        { x: Math.min(3.2, halfWidth * 0.39), y: -0.45, scale: 1, tilt: 0.19, turn: -0.3 },
        { tilt: 0.42, spin: 0.14 },
        { tilt: 0.3, spin: 0.22 },
        { tilt: 0.45, spin: 0.14 },
        { tilt: 0.2, spin: 0.12 },
        { tilt: 0.35, spin: 0.18 },
        { y: -0.2, tilt: 0.1, dim: 0.42 },
        { y: -1.1, z: -0.5, tilt: 0.12, dim: 0.8 },
        { tilt: 0.12, turn: -0.65 },
        { tilt: 0.5, turn: -0.6 },
      ];
  const beside = (i: number) => (i >= 1 && i <= 5) || i >= 8;
  return list.map((own, i) => ({ ...(beside(i) ? side : base), ...own }));
}
