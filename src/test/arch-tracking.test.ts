import { describe, expect, it } from "vitest";
import { ARCH_VIDEO, announcementReveal, archHomographyAt, archMatrix3d, videoBox } from "@/lib/arch-tracking";

describe("arch announcement tracking", () => {
  it("keeps the announcement hidden through Clip 1 and the arch close-up (before 9s)", () => {
    for (const time of [0, 3, 6, 8.5, 9]) expect(announcementReveal(time)).toBe(0);
  });

  it("reveals the announcement inside the 9-12s section and holds it to the end", () => {
    expect(announcementReveal(9.6)).toBeGreaterThan(0);
    expect(announcementReveal(9.6)).toBeLessThan(1);
    expect(announcementReveal(11)).toBe(1);
    expect(announcementReveal(ARCH_VIDEO.duration)).toBe(1);
  });

  it("follows the paper: tilted at 9s, exactly on the final frame's paper at the end", () => {
    const early = archHomographyAt(9);
    expect(Math.abs(early[1])).toBeGreaterThan(0.05);
    expect(archHomographyAt(ARCH_VIDEO.duration)).toEqual([1, 0, 0, 0, 1, 0, 0, 0]);
  });

  it("places the layer in the video picture for both cropped (cover) and fitted (contain) sizing", () => {
    expect(videoBox(360, 640, "cover")).toEqual({ scale: 0.5, offsetX: 0, offsetY: 0 });
    const phone = videoBox(393, 609, "cover");
    expect(phone.scale).toBeCloseTo(393 / 720);
    expect(phone.offsetY).toBeLessThan(0);
    const desktop = videoBox(1280, 640, "contain");
    expect(desktop).toEqual({ scale: 0.5, offsetX: 460, offsetY: 0 });
    expect(archMatrix3d(ARCH_VIDEO.duration, desktop)).toBe("matrix3d(0.5,0,0,0,0,0.5,0,0,0,0,1,0,460,0,0,1)");
  });
});
