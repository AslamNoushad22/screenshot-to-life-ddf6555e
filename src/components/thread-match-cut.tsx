import { useEffect, useRef } from "react";
import { ARCH_VIDEO, videoBox } from "@/lib/arch-tracking";
import { FILM_THREAD_WIDTH, threadShape, type FilmBox, type ThreadPoint } from "@/lib/thread-path";

// The film the opening hands over to: its video held on the first frame, or none (fallback scenes).
export type FilmSource = { video: HTMLVideoElement | null };

const GLINT_START = 150;
const GLINT_MS = 750;
const DRAW_START = 780;
const DRAW_MS = 1650;
const REVEAL_MS = 1450;
// Longest the card waits for the film before it simply gives way.
const FILM_WAIT_MS = 4800;
const MASK_SCALE = 0.2;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

function tracePath(ctx: CanvasRenderingContext2D, points: ThreadPoint[]) {
  const first = points[0];
  const end = points.at(-1);
  if (!first || !end) return;
  ctx.beginPath();
  ctx.moveTo(first.x, first.y);
  for (let i = 1; i < points.length - 1; i += 1) {
    const here = points[i];
    const next = points[i + 1];
    if (!here || !next) continue;
    ctx.quadraticCurveTo(here.x, here.y, (here.x + next.x) / 2, (here.y + next.y) / 2);
  }
  ctx.lineTo(end.x, end.y);
}

// A fine twisted gold cord lit from the upper right, like the one in the film.
function drawThread(ctx: CanvasRenderingContext2D, points: ThreadPoint[], width: number, lift: number, alpha: number, dpr: number) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  tracePath(ctx, points);
  ctx.shadowColor = `rgba(72, 48, 16, ${0.5 * lift})`;
  ctx.shadowBlur = width * 1.3 * dpr;
  ctx.shadowOffsetX = -width * 0.45 * dpr * lift;
  ctx.shadowOffsetY = width * 0.7 * dpr * lift;
  ctx.lineWidth = width;
  ctx.strokeStyle = "rgb(142, 110, 62)";
  ctx.stroke();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = width * 0.62;
  ctx.strokeStyle = "rgb(196, 164, 110)";
  ctx.stroke();
  if (width > 1.6) {
    ctx.setLineDash([width * 0.9, width * 0.8]);
    ctx.lineWidth = width * 0.85;
    ctx.strokeStyle = "rgba(96, 70, 32, 0.3)";
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.translate(width * 0.13, -width * 0.15);
  tracePath(ctx, points);
  ctx.lineWidth = Math.max(0.5, width * 0.22);
  ctx.strokeStyle = "rgba(252, 236, 196, 0.8)";
  ctx.stroke();
  ctx.restore();
}

// The match cut from the card to the film. A gilt rule on the card catches the light, is drawn
// out into a gold thread that comes to rest exactly where the thread lies in the film's first
// frame, and the film's own first frame then spreads outward from the thread. `onDone` fires
// with the screen showing that frame, so the video can start with no visible change.
export function ThreadMatchCut({ film, onDone, onFallback }: { film: FilmSource | null; onDone: () => void; onFallback: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const filmRef = useRef(film);
  const doneRef = useRef(onDone);
  const fallbackRef = useRef(onFallback);
  const plainRef = useRef(false);
  const startedRef = useRef(0);

  useEffect(() => {
    filmRef.current = film;
    doneRef.current = onDone;
    fallbackRef.current = onFallback;
  });

  useEffect(() => {
    startedRef.current = performance.now();
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    let ctx: CanvasRenderingContext2D | null = null;
    try { ctx = canvas?.getContext("2d") ?? null; } catch { ctx = null; }
    const rule = host?.querySelector(".fine-divider")?.getBoundingClientRect();
    if (!canvas || !host || !ctx || !rule || rule.width === 0 || typeof window.requestAnimationFrame !== "function") {
      plainRef.current = true;
      return;
    }

    const frame = host.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(frame.width * dpr);
    canvas.height = Math.round(frame.height * dpr);
    const origin = { x1: rule.left - frame.left, x2: rule.right - frame.left, y: rule.top + rule.height / 2 - frame.top };

    const filmBox = (video: HTMLVideoElement | null): FilmBox => {
      const rect = video?.getBoundingClientRect();
      const area = rect && rect.width > 0 ? rect : frame;
      const fit = videoBox(area.width, area.height, video ? window.getComputedStyle(video).objectFit : "cover");
      return { left: area.left - frame.left + fit.offsetX, top: area.top - frame.top + fit.offsetY, width: ARCH_VIDEO.width * fit.scale, height: ARCH_VIDEO.height * fit.scale };
    };
    const box = filmBox(document.querySelector<HTMLVideoElement>(".intro video"));
    const rest = threadShape(1, origin, box);
    const restWidth = Math.max(1.6, FILM_THREAD_WIDTH * box.width);
    // Far enough that the spreading frame reaches every corner of the screen.
    const reach = Math.max(...[[0, 0], [frame.width, 0], [0, frame.height], [frame.width, frame.height]].map(([cx, cy]) =>
      Math.min(...rest.map((point) => Math.hypot(point.x - (cx ?? 0), point.y - (cy ?? 0)))))) + 24;

    const mask = document.createElement("canvas");
    mask.width = Math.max(1, Math.round(frame.width * MASK_SCALE));
    mask.height = Math.max(1, Math.round(frame.height * MASK_SCALE));
    const maskCtx = mask.getContext("2d");
    let scene: HTMLCanvasElement | null = null;
    let revealAt = 0;
    let finished = false;
    let rafId = 0;

    // The film's first frame, taken from the held video itself so colours match it exactly.
    const captureScene = (video: HTMLVideoElement) => {
      try {
        const still = document.createElement("canvas");
        still.width = canvas.width;
        still.height = canvas.height;
        const stillCtx = still.getContext("2d");
        if (!stillCtx) return null;
        const live = filmBox(video);
        stillCtx.fillStyle = (video.parentElement && window.getComputedStyle(video.parentElement).backgroundColor) || "#f6efe2";
        stillCtx.fillRect(0, 0, still.width, still.height);
        stillCtx.drawImage(video, live.left * dpr, live.top * dpr, live.width * dpr, live.height * dpr);
        try {
          const probe = stillCtx.getImageData(Math.round((live.left + live.width / 2) * dpr), Math.round((live.top + live.height / 2) * dpr), 1, 1).data;
          if (probe[3] === 0) return null;
        } catch { /* unreadable pixels still draw correctly */ }
        return still;
      } catch {
        return null;
      }
    };

    const finish = (callback: () => void) => {
      if (finished) return;
      finished = true;
      callback();
    };

    const tick = (now: number) => {
      if (finished) return;
      const elapsed = now - startedRef.current;
      const drawn = clamp01((elapsed - DRAW_START) / DRAW_MS);
      const settled = elapsed >= DRAW_START + DRAW_MS;
      const source = filmRef.current;

      if (settled && !scene) {
        if (source?.video && maskCtx) scene = captureScene(source.video);
        if (scene) revealAt = elapsed + 60;
        else if (source || elapsed > FILM_WAIT_MS) { finish(() => fallbackRef.current()); return; }
      }
      const spread = scene ? clamp01((elapsed - revealAt) / REVEAL_MS) : 0;
      const points = threadShape(drawn, origin, box);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (scene && maskCtx && elapsed >= revealAt) {
        const radius = restWidth * 1.5 + (reach - restWidth * 1.5) * smooth(spread) ** 1.35;
        maskCtx.setTransform(1, 0, 0, 1, 0, 0);
        maskCtx.clearRect(0, 0, mask.width, mask.height);
        maskCtx.setTransform(MASK_SCALE, 0, 0, MASK_SCALE, 0, 0);
        maskCtx.lineCap = "round";
        maskCtx.lineJoin = "round";
        maskCtx.strokeStyle = "#000";
        maskCtx.shadowColor = "#000";
        maskCtx.shadowBlur = (6 + radius * 0.55) * MASK_SCALE;
        maskCtx.lineWidth = radius * 2;
        tracePath(maskCtx, rest);
        maskCtx.stroke();
        ctx.drawImage(scene, 0, 0);
        if (spread < 1) {
          ctx.globalCompositeOperation = "destination-in";
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(mask, 0, 0, canvas.width, canvas.height);
          ctx.globalCompositeOperation = "source-over";
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // The rule catches a warm reflection that runs along it.
      const glint = clamp01((elapsed - GLINT_START) / GLINT_MS);
      if (glint > 0 && glint < 1) {
        const gx = origin.x1 - 18 + (origin.x2 - origin.x1 + 36) * smooth(glint);
        const size = Math.max(16, (origin.x2 - origin.x1) * 0.22);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = Math.sin(glint * Math.PI) * 0.85;
        ctx.translate(gx, origin.y);
        ctx.scale(1, 0.3);
        const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
        glow.addColorStop(0, "rgba(255, 238, 198, 0.95)");
        glow.addColorStop(0.35, "rgba(240, 206, 140, 0.4)");
        glow.addColorStop(1, "rgba(240, 206, 140, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      const present = clamp01((elapsed - GLINT_START - 120) / 480);
      const handover = scene ? 1 - clamp01((elapsed - revealAt) / 520) : 1;
      drawThread(ctx, points, 1.1 + (restWidth - 1.1) * smooth(drawn), smooth(drawn), present * handover, dpr);

      if (scene && spread >= 1) { finish(() => doneRef.current()); return; }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => { finished = true; window.cancelAnimationFrame(rafId); };
  }, []);

  // Without a drawing surface the card simply gives way once the film is ready.
  useEffect(() => {
    if (!plainRef.current) return;
    const elapsed = performance.now() - startedRef.current;
    const wait = (film ? DRAW_START + DRAW_MS : FILM_WAIT_MS) - elapsed;
    const timer = window.setTimeout(() => fallbackRef.current(), Math.max(0, wait));
    return () => window.clearTimeout(timer);
  }, [film]);

  return <canvas ref={canvasRef} className="opening-thread" aria-hidden="true" />;
}
