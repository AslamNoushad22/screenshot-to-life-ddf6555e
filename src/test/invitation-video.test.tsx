import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Route as IndexRoute } from "@/routes/index";

import introVideo from "@/assets/invitation-intro.mp4.asset.json";
import { REPO_VIDEO } from "@/lib/media";

const VIDEO_SRC = introVideo.url;

function renderHome() {
  const Component = IndexRoute.options.component;
  if (!Component) throw new Error("Missing home component");
  return render(<Component />);
}

describe("Cinematic intro video integration", () => {
  beforeEach(() => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("does not preload or render the video before clicking OPEN INVITATION", () => {
    const { container } = renderHome();
    expect(screen.getByRole("button", { name: /open invitation/i })).toBeInTheDocument();
    expect(container.querySelector("video")).toBeNull();
  });

  it("shows the blessing line above the names, then the sentence and button, on the opening screen", () => {
    const { container } = renderHome();
    const content = container.querySelector<HTMLElement>(".opening-content");
    expect(content).not.toBeNull();
    expect(content?.querySelector(".opening-eyebrow")?.textContent).toBe("WITH THE BLESSINGS OF ALLAH");

    const text = content?.textContent ?? "";
    const at = (s: string) => text.indexOf(s);
    expect(at("WITH THE BLESSINGS OF ALLAH")).toBeGreaterThanOrEqual(0);
    expect(at("WITH THE BLESSINGS OF ALLAH")).toBeLessThan(at("Fathima Rinsha"));
    expect(at("Fathima Rinsha")).toBeLessThan(at("Anjoom Irshad"));
    expect(at("Anjoom Irshad")).toBeLessThan(at("Together with their families, invite you to celebrate their Nikah."));
    expect(at("Together with their families, invite you to celebrate their Nikah.")).toBeLessThan(at("OPEN INVITATION"));
  });

  it("plays the muted inline video without captions, carries the hidden arch announcement, holds the final frame, and crossfades to reveal the invitation when ended", async () => {
    vi.useFakeTimers();
    try {
      const { container } = renderHome();
      fireEvent.click(screen.getByRole("button", { name: /open invitation/i }));

      const video = container.querySelector("video") as HTMLVideoElement | null;
      expect(video).not.toBeNull();
      expect(video?.getAttribute("src")).toBe(VIDEO_SRC);
      expect(video?.muted).toBe(true);
      expect(video?.playsInline).toBe(true);
      expect(video?.autoplay).toBe(true);
      expect(container.querySelector(".intro-caption")).toBeNull();
      expect(container.querySelector(".intro-vignette")).toBeNull();
      // The announcement is carried by the single video intro, hidden until the arch is in frame.
      expect(container.querySelectorAll("video")).toHaveLength(1);
      const ink = container.querySelector<HTMLElement>(".arch-announcement-ink");
      expect(ink).not.toBeNull();
      expect(ink?.textContent).toContain("WITH THE BLESSINGS OF ALLAH");
      expect(ink?.textContent).toContain("Fathima Rinsha");
      expect(ink?.textContent).toContain("Anjoom Irshad");
      expect(ink?.textContent).toContain("Together with their families, invite you to celebrate their Nikah.");
      expect(ink?.style.getPropertyValue("--reveal")).toBe("0.0000");

      if (!video) throw new Error("Missing intro video");
      fireEvent.ended(video);
      // Video remains mounted holding its final frame while waiting for readiness & starting crossfade
      expect(container.querySelector("video")).not.toBeNull();
      expect(container.querySelector(".video-intro")).not.toBeNull();

      await act(async () => {
        await vi.advanceTimersByTimeAsync(250);
      });
      expect(container.querySelector(".video-handoff")).not.toBeNull();

      await act(async () => {
        await vi.advanceTimersByTimeAsync(800);
      });
      expect(container.querySelector('[role="dialog"]')).toBeNull();
      expect(screen.getByLabelText("Your formal invitation")).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("holds frame one until the foreground exits, then releases the ready film", async () => {
    vi.useFakeTimers();
    try {
      const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => undefined);
      const play = HTMLMediaElement.prototype.play as unknown as ReturnType<typeof vi.fn>;
      const { container } = renderHome();
      fireEvent.click(screen.getByRole("button", { name: /open invitation/i }));
      // The video is started inside the tap, underneath the card that is still on screen.
      expect(container.querySelector("video")).not.toBeNull();
      expect(play).toHaveBeenCalledTimes(1);
      expect(container.querySelector(".opening.is-leaving")).not.toBeNull();

      // As soon as it runs it is put back on frame one to wait for the handover.
      const playingVideo = container.querySelector("video");
      if (!playingVideo) throw new Error("Missing intro video");
      fireEvent.playing(playingVideo);
      expect(pause).toHaveBeenCalledTimes(1);

      // Readiness cannot remove the still before the foreground has finished fading.
      expect(container.querySelector(".opening")).not.toBeNull();
      await act(async () => { await vi.advanceTimersByTimeAsync(600); });
      expect(container.querySelector(".opening")).toBeNull();
      expect(container.querySelector("video")).not.toBeNull();
      expect(play).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it("allows skipping the video intro via Skip Intro", () => {
    const { container } = renderHome();
    fireEvent.click(screen.getByRole("button", { name: /open invitation/i }));
    expect(container.querySelector("video")).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /skip intro/i }));
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(screen.getByLabelText("Your formal invitation")).toBeInTheDocument();
  });

  it("falls back to the photographic intro sequence if video playback errors", () => {
    const { container } = renderHome();
    fireEvent.click(screen.getByRole("button", { name: /open invitation/i }));

    const video = container.querySelector("video");
    expect(video).not.toBeNull();
    // Neither copy of the film can be read: the project's own, then the repository's.
    if (!video) throw new Error("Missing intro video");
    fireEvent.error(video);
    const fallbackVideo = container.querySelector("video");
    if (!fallbackVideo) throw new Error("Missing fallback video");
    fireEvent.error(fallbackVideo);

    expect(container.querySelector("video")).toBeNull();
    expect(container.querySelector(".arch-intro")).not.toBeNull();
    expect(screen.getByRole("button", { name: /skip intro/i })).toBeInTheDocument();
  });

  it("takes the film from the repository when the project's own copy cannot be read", () => {
    const { container } = renderHome();
    fireEvent.click(screen.getByRole("button", { name: /open invitation/i }));

    const video = container.querySelector("video");
    expect(video?.getAttribute("src")).toBe(VIDEO_SRC);

    // A fresh import has no asset store of its own, so the repository's copy takes over.
    if (!video) throw new Error("Missing intro video");
    fireEvent.error(video);
    expect(container.querySelector("video")?.getAttribute("src")).toBe(REPO_VIDEO);

    // Only when neither copy can be read does the photographic sequence stand in.
    const fallbackVideo = container.querySelector("video");
    if (!fallbackVideo) throw new Error("Missing fallback video");
    fireEvent.error(fallbackVideo);
    expect(container.querySelector("video")).toBeNull();
    expect(container.querySelector(".arch-intro")).not.toBeNull();
  });

  it("respects prefers-reduced-motion by skipping directly to the invitation", () => {
    vi.spyOn(window, "matchMedia").mockImplementation((query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }));

    const { container } = renderHome();
    fireEvent.click(screen.getByRole("button", { name: /open invitation/i }));

    expect(container.querySelector("video")).toBeNull();
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(screen.getByLabelText("Your formal invitation")).toBeInTheDocument();
  });
});
