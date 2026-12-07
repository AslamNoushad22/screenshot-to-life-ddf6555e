import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { CinematicIntro, Countdown, DuaSection, EventDetails, InvitationActions, InvitationLetter, OpeningScreen } from "@/components/invitation";
import type { FilmSource } from "@/components/thread-match-cut";
import { coupleNames, event } from "@/lib/event";
import introVideo from "@/assets/invitation-intro.mp4.asset.json";
import { REPO_VIDEO } from "@/lib/media";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: `${coupleNames} — A Special Nikah Invitation` },
      { name: "description", content: `You are warmly invited to the Nikah of ${coupleNames}. ${event.dateLabel}, ${event.timeLabel} at ${event.venue}, ${event.location}.` },
      { property: "og:title", content: `${coupleNames} — A Special Invitation` },
      { property: "og:description", content: `Celebrate a beautiful beginning. ${event.dateLabel} · ${event.venue}, ${event.location}.` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function Index() {
  const [phase, setPhase] = useState<"closed" | "intro" | "open">("closed");
  const activated = useRef(false);
  const invitationRef = useRef<HTMLElement>(null);
  const [curtain, setCurtain] = useState(true);
  const [film, setFilm] = useState<FilmSource | null>(null);
  const complete = useCallback(() => setPhase("open"), []);
  const liftCurtain = useCallback(() => setCurtain(false), []);
  const markFilmReady = useCallback((video?: HTMLVideoElement) => setFilm({ video: video ?? null }), []);
  useEffect(() => {
    if (phase === "open") {
      window.scrollTo({ top: 0, behavior: "instant" });
      invitationRef.current?.focus({ preventScroll: true });
    }
  }, [phase]);
  function open() {
    if (activated.current) return;
    activated.current = true;
    setPhase(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "open" : "intro");
  }
  return (
    <>
    {phase !== "closed" && <main className="invitation-site cinematic-arrival" ref={invitationRef} tabIndex={-1} inert={phase === "intro"} aria-hidden={phase === "intro" ? true : undefined}>
      <nav className="site-nav" aria-label="Invitation sections"><a href="#invitation">INVITATION</a><a href="#celebration">CELEBRATION</a><a href="#venue">VENUE</a></nav>
      <InvitationLetter />
      <Countdown />
      <EventDetails />
      <InvitationActions />
      <DuaSection />
    </main>}
    {phase === "intro" && <CinematicIntro onComplete={complete} videoSrc={introVideo.url} fallbackSrc={REPO_VIDEO} onVisible={markFilmReady} hold={curtain} />}
    {/* The opening card stays above the waiting film until its gold thread has become the film's. */}
    {(phase === "closed" || (phase === "intro" && curtain)) && <OpeningScreen onOpen={open} leaving={phase === "intro"} film={film} onGone={liftCurtain} />}
    </>
  );
}
