// The gold thread exactly as it lies in the first frame of the intro video, measured from that
// frame: points from where it enters at the top to where it leaves at the bottom right, as
// fractions of the 720x1280 picture. Re-measure if the video file ever changes.
export const FILM_THREAD: ReadonlyArray<readonly [number, number]> = [
  [0.1863, -0.0004], [0.1488, 0.0334], [0.1204, 0.07], [0.1188, 0.109], [0.1775, 0.1279], [0.2472, 0.1356],
  [0.313, 0.1506], [0.3709, 0.1735], [0.4171, 0.2039], [0.4489, 0.2395], [0.4639, 0.2783], [0.4591, 0.3181],
  [0.4336, 0.3553], [0.3991, 0.3902], [0.3594, 0.4233], [0.3299, 0.4595], [0.3152, 0.4985], [0.3289, 0.5375],
  [0.37, 0.5686], [0.425, 0.5937], [0.4895, 0.6101], [0.5546, 0.6261], [0.619, 0.6429], [0.6792, 0.664],
  [0.7267, 0.6933], [0.7718, 0.7236], [0.7976, 0.7602], [0.8076, 0.7998], [0.8067, 0.8397], [0.8064, 0.8797],
  [0.822, 0.9184], [0.8608, 0.9517], [0.9105, 0.98], [0.9722, 0.9992],
];

// Thread thickness in the film, as a fraction of the picture's width.
export const FILM_THREAD_WIDTH = 5.6 / 720;

export type ThreadPoint = { x: number; y: number };
// The gilt rule on the card that the thread is drawn out of.
export type ThreadOrigin = { x1: number; x2: number; y: number };
// Where the video picture sits on screen.
export type FilmBox = { left: number; top: number; width: number; height: number };

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const easeInOut = (value: number) => (value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2);

// How long the outermost parts of the thread wait before following the middle.
const STAGGER = 0.3;
// The part of the thread that leaves the rule first.
const LEAD = 0.45;

// The thread on its way from the card's gilt rule (progress 0) to the film's thread (progress 1).
// It ends exactly on the film's first frame, so the cut to the video shows no jump.
export function threadShape(progress: number, origin: ThreadOrigin, box: FilmBox): ThreadPoint[] {
  const amount = clamp01(progress);
  const last = FILM_THREAD.length - 1;
  return FILM_THREAD.map(([fx, fy], index) => {
    const along = index / last;
    const delay = STAGGER * (Math.abs(along - LEAD) / Math.max(LEAD, 1 - LEAD));
    const eased = easeInOut(clamp01((amount - delay) / (1 - STAGGER)));
    const startX = origin.x1 + (origin.x2 - origin.x1) * along;
    const endX = box.left + fx * box.width;
    const endY = box.top + fy * box.height;
    // A little slack that settles as the thread comes to rest.
    const slack = Math.sin(along * Math.PI * 3 + amount * 5) * box.width * 0.012 * eased * (1 - eased) * 4;
    return { x: startX + (endX - startX) * eased + slack, y: origin.y + (endY - origin.y) * eased };
  });
}
