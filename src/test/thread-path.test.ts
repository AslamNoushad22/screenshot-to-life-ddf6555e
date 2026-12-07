import { describe, expect, it } from "vitest";
import { FILM_THREAD, threadShape } from "@/lib/thread-path";

const origin = { x1: 140, x2: 250, y: 210 };
const box = { left: 0, top: -62, width: 393, height: 699 };

describe("gold thread match cut", () => {
  it("starts as the gilt rule on the card", () => {
    const points = threadShape(0, origin, box);
    expect(points.every((point) => Math.abs(point.y - origin.y) < 1e-6)).toBe(true);
    expect(points[0]?.x).toBeCloseTo(origin.x1, 6);
    expect(points.at(-1)?.x).toBeCloseTo(origin.x2, 6);
  });

  it("ends exactly on the thread of the film's first frame", () => {
    const points = threadShape(1, origin, box);
    FILM_THREAD.forEach(([fx, fy], index) => {
      expect(points[index]?.x).toBeCloseTo(box.left + fx * box.width, 6);
      expect(points[index]?.y).toBeCloseTo(box.top + fy * box.height, 6);
    });
  });
});
