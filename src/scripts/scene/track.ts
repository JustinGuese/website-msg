/**
 * Maps the scroll position to a blend of two scene states, using every element with
 * `data-state` as a waypoint. Shapes hold still around each waypoint and morph
 * in the middle of the gap.
 */
export function createScrollTrack() {
  let stops: { y: number; state: number }[] = [];

  const measure = () => {
    const vh = innerHeight;
    stops = [...document.querySelectorAll<HTMLElement>('[data-state]')].flatMap((el) => {
      const state = Number(el.dataset.state);
      const top = el.getBoundingClientRect().top + scrollY;
      const height = el.offsetHeight;
      return height > vh * 1.3
        ? [
            { y: top + vh * 0.35, state },
            { y: top + height - vh * 0.65, state },
          ]
        : [{ y: top + height / 2, state }];
    });
    if (stops.length) stops[0].y = Math.max(stops[0].y, vh / 2);
  };

  /** Scroll position expressed in waypoints: 2.4 is 40% of the way from stop 2 to stop 3. */
  const read = () => {
    if (!stops.length) measure();
    const at = scrollY + innerHeight / 2;
    if (!stops.length || at <= stops[0].y) return 0;
    for (let i = 1; i < stops.length; i++) {
      const a = stops[i - 1];
      const b = stops[i];
      if (at <= b.y) return i - 1 + Math.min(1, Math.max(0, ((at - a.y) / (b.y - a.y) - 0.18) / 0.64));
    }
    return stops.length - 1;
  };

  /** The two scene states around a waypoint position, and how far between them. */
  const blend = (position: number) => {
    const i = Math.min(Math.max(0, Math.floor(position)), Math.max(0, stops.length - 1));
    const from = stops[i]?.state ?? 0;
    const to = stops[i + 1]?.state ?? from;
    return { from, to, mix: Math.min(1, Math.max(0, position - i)) };
  };

  return { measure, read, blend };
}
