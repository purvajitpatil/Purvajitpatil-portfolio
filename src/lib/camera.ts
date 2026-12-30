import { PHONE, scene, type SceneName } from "@/data/media";

const WIDE = 16 / 9;
const TALL = 1 / 2;
/** Pixels by which a shot is moved sideways, set with slide(). */
const nudge: Partial<Record<SceneName, number>> = {};
type Size = { width: number; height: number };

/** Measures of a picture that covers the box it is shown in. */
function layout(name: SceneName, screen: Size) {
  const s = scene(name);
  const upright = matchMedia(PHONE).matches;
  const tall = upright && Boolean(s.phone);
  const ratio = tall ? TALL : WIDE;
  const [ax, ay] = tall ? s.phone!.aim : s.aim;
  const place = s.box && !upright ? s.box : { size: 1, x: 0, y: 0 };
  const [fx, fy] = tall ? [0.5, 0] : (s.focus.split(" ").map((v) => parseFloat(v) / 100) as [number, number]);
  const box = { width: screen.width * place.size, height: screen.height * place.size };
  const width = Math.max(box.width, box.height * ratio);
  const height = Math.max(box.height, box.width / ratio);
  return { place, box, width, height, ax, ay, fx, fy, left: screen.width * place.x + (box.width - width) * fx, top: screen.height * place.y + (box.height - height) * fy };
}

/** Where the aim of a scene lies on the screen. */
export function aimOf(name: SceneName, screen: Size) {
  const { left, top, width, height, ax, ay } = layout(name, screen);
  return { x: (nudge[name] ?? 0) + left + width * ax, y: top + height * ay };
}

/**
 * Moves a shot sideways until its aim stands at x, as far as the picture reaches. First inside its box, where the picture is cropped,
 * then together with the box. Returns both parts in pixels. Without x the shot goes back.
 */
export function slide(name: SceneName, screen: Size, x?: number) {
  const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, Math.min(a, b)), Math.max(a, b));
  const { left, width, box, place, ax, fx } = layout(name, screen);
  const want = x === undefined ? 0 : clamp(x - left - width * ax, screen.width - width - left, -left);
  const inside = clamp(want, (box.width - width) * (1 - fx), (width - box.width) * fx);
  const whole = clamp(want - inside, screen.width - box.width - screen.width * place.x, -screen.width * place.x);
  nudge[name] = inside + whole;
  return { inside, whole };
}

/** The same as a transform origin, for a camera that pushes towards it. It stays on the screen: a picture that grows from a point beside it would show its edge. */
export const origin = (name: SceneName, el: HTMLElement) => {
  const width = el.offsetWidth, height = el.offsetHeight;
  const { x, y } = aimOf(name, { width, height });
  return `${Math.min(Math.max(x, 0), width)}px ${Math.min(Math.max(y, 0), height)}px`;
};

/** The second shot pulls back from the figure of the first until the whole place can be seen: when, for how long, and from how near. In screens of scrolling, slow at both ends (power2.inOut). */
export function pullBack(name: SceneName) {
  const { match = 1, phone, twin } = scene(name);
  /* How near the first camera has come by then. */
  const zoom = twin ? 1.175 : 1;
  return { start: 0.05, length: 1.45, zoom, from: ((matchMedia(PHONE).matches && phone?.match) || match) * zoom };
}
