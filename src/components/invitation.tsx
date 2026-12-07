import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { ArrowDown, ArrowUpRight, CalendarDays, Clock3, Download, MapPin, MessageCircle, MoveRight, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { announcement, bismillah, coupleNames, createCalendar, dua, event, getCountdown, whatsappUrl } from "@/lib/event";
import { ARCH_VIDEO, announcementReveal, archMatrix3d, videoBox } from "@/lib/arch-tracking";
import { ThreadMatchCut, type FilmSource } from "@/components/thread-match-cut";
import { MEDIA } from "@/lib/media";

const { damask, card, thread, arch } = MEDIA;

function FineDivider() {
  return <div className="fine-divider" aria-hidden="true"><span /></div>;
}

const LEAF = "M0 0 C3.5 -4.6 10 -5 14 0 C10 5 3.5 4.6 0 0 Z";

function FoilDefs() {
  return <svg width="0" height="0" className="foil-defs" aria-hidden="true" focusable="false"><defs>
    <linearGradient id="letter-foil" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="var(--antique)" /><stop offset=".45" stopColor="var(--champagne)" /><stop offset=".55" stopColor="var(--silk)" /><stop offset=".7" stopColor="var(--champagne)" /><stop offset="1" stopColor="var(--antique)" />
    </linearGradient>
  </defs></svg>;
}

function CornerVine() {
  return <g>
    <path d="M30 22 C52 26 66 18 86 10 C96 6 106 8 110 14 C113 19 108 24 103 21 C99 18 103 13 106 16" />
    <path d="M54 23 C60 31 70 33 78 30" />
    <path d="M78 30 C82 28 84 31 82 34 C80 36 77 34 78 31" />
    {[[42, 25, -12], [62, 20, -24], [72, 16, 210], [90, 8, -30], [66, 30, 20]].map(([x, y, r]) => <path key={`${x}-${y}`} className="leaf" d={LEAF} transform={`translate(${x} ${y}) rotate(${r})`} />)}
    <circle className="berry" cx="98" cy="20" r="1.4" /><circle className="berry" cx="50" cy="16" r="1.1" />
  </g>;
}

function EngravedCorner({ position }: { position: "tl" | "tr" | "br" | "bl" }) {
  return <svg className={`engraved-corner corner-${position}`} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
    <path className="corner-rule" d="M4 116 V4 H116 M10 110 V10 H110" />
    <CornerVine />
    <g transform="matrix(0 1 1 0 0 0)"><CornerVine /></g>
    <g transform="translate(22 22)">
      {[0, 45, 90, 135, 180, 225, 270, 315].map(r => <path key={r} className="petal" d="M0 0 C3 -4 3 -10 0 -13 C-3 -10 -3 -4 0 0 Z" transform={`rotate(${r})`} />)}
      <circle r="3.2" className="rosette-heart" /><circle r="16" className="corner-ring" />
    </g>
  </svg>;
}

function FiligreeCrest({ className }: { className: string }) {
  return <svg className={className} viewBox="0 0 260 44" aria-hidden="true" focusable="false">
    <g className="crest-arm"><path d="M118 30 C100 30 92 18 76 20 C62 22 60 34 48 32 C40 31 38 24 44 22 C49 21 50 27 46 28" /><path d="M76 20 C70 12 58 12 50 16" />{[[96, 25, 200], [62, 26, 150], [58, 13, 190]].map(([x, y, r]) => <path key={x} className="leaf" d={LEAF} transform={`translate(${x} ${y}) rotate(${r}) scale(.8)`} />)}</g>
    <g className="crest-arm" transform="matrix(-1 0 0 1 260 0)"><path d="M118 30 C100 30 92 18 76 20 C62 22 60 34 48 32 C40 31 38 24 44 22 C49 21 50 27 46 28" /><path d="M76 20 C70 12 58 12 50 16" />{[[96, 25, 200], [62, 26, 150], [58, 13, 190]].map(([x, y, r]) => <path key={x} className="leaf" d={LEAF} transform={`translate(${x} ${y}) rotate(${r}) scale(.8)`} />)}</g>
    <g transform="translate(130 28)">
      <path className="petal" d="M0 0 C-5 -7 -4 -17 0 -24 C4 -17 5 -7 0 0 Z" />
      <path className="petal" d="M0 0 C-8 -4 -14 -12 -14 -19 C-7 -16 -2 -9 0 0 Z" /><path className="petal" d="M0 0 C8 -4 14 -12 14 -19 C7 -16 2 -9 0 0 Z" />
      <path d="M-16 4 C-8 1 8 1 16 4" /><circle className="berry" cy="9" r="1.6" />
    </g>
  </svg>;
}

function OrnateDivider() {
  return <svg className="ornate-divider" viewBox="0 0 280 24" aria-hidden="true" focusable="false">
    <path d="M8 12 H104 M176 12 H272" className="hairline" />
    <path d="M104 12 C112 12 114 5 120 6 C125 7 124 13 119 12 M176 12 C168 12 166 5 160 6 C155 7 156 13 161 12" />
    <path d="M104 12 C112 12 114 19 120 18 C125 17 124 11 119 12 M176 12 C168 12 166 19 160 18 C155 17 156 11 161 12" />
    <path className="petal" d="M140 3 L147 12 L140 21 L133 12 Z" /><circle className="rosette-heart" cx="140" cy="12" r="1.8" />
    <circle className="berry" cx="127" cy="12" r="1.3" /><circle className="berry" cx="153" cy="12" r="1.3" />
  </svg>;
}

function ArchComposition() {
  return <div className="arch-composition" aria-label="Arch invitation composition">
      <div className="arch-blessing">
        <p className="blessing-line">{bismillah}</p>
      </div>
      <div className="arch-names">
        <h2>{event.bride}</h2>
        <p>&amp;</p>
        <h2>{event.groom}</h2>
      </div>
      <div className="arch-venue-block"><FineDivider /><p className="arch-venue">{event.venue}<br /><span>{event.location}</span></p></div>
      <div className="arch-dua">
        <p className="blessing-line">{dua}</p>
      </div>
  </div>;
}

function AnnouncementText() {
  return <div className="arch-announcement-text">
    <p className="announcement-blessing">{announcement.blessing}</p>
    <div className="announcement-names">
      <p>{event.bride}</p>
      <p className="announcement-ampersand">&amp;</p>
      <p>{event.groom}</p>
    </div>
    <p className="announcement-invitation">{announcement.invitation}</p>
  </div>;
}

// The announcement printed on the video's own ivory paper: two layers in the video's pixel
// space (a pale raised edge, then the gold ink multiplied into the footage) that the intro
// moves with the tracked paper on every video frame.
function ArchAnnouncement({ highlightRef, inkRef }: { highlightRef: RefObject<HTMLDivElement | null>; inkRef: RefObject<HTMLDivElement | null> }) {
  return <>
    <div className="arch-announcement arch-announcement-highlight" ref={highlightRef} aria-hidden="true"><AnnouncementText /></div>
    <div className="arch-announcement arch-announcement-ink" ref={inkRef}><AnnouncementText /></div>
  </>;
}

const CURTAIN_FADE_MS = 900;

// While `leaving`, the opening screen stays on top of the intro, which waits on its first frame:
// a gilt rule on the card becomes the film's gold thread and the film spreads out from it.
export function OpeningScreen({ onOpen, leaving = false, film = null, onGone }: { onOpen: () => void; leaving?: boolean; film?: FilmSource | null; onGone?: () => void }) {
  const [fading, setFading] = useState(false);
  const gone = useCallback(() => onGone?.(), [onGone]);
  const fade = useCallback(() => setFading(true), []);

  useEffect(() => {
    if (!fading) return;
    const goneTimer = window.setTimeout(gone, CURTAIN_FADE_MS);
    return () => window.clearTimeout(goneTimer);
  }, [fading, gone]);

  return (
    <main className={`opening${leaving ? " is-leaving" : ""}${fading ? " is-fading" : ""}`} inert={leaving} aria-hidden={leaving ? true : undefined}>
      <img className="opening-background" src={damask} width={1536} height={1024} alt="" fetchPriority="high" />
      <div className="opening-card">
        <img className="opening-card-paper" src={card} width={1024} height={1536} alt="" fetchPriority="high" />
        <div className="opening-content">
          <div className="opening-heading">
            <p className="opening-eyebrow">A SPECIAL INVITATION</p>
            <p className="opening-message">You are warmly invited to celebrate<br />a beautiful beginning</p>
          </div>
          <FineDivider />
          <h1 className="opening-names">
            <span>{event.bride}</span>
            <span className="ampersand">&amp;</span>
            <span>{event.groom}</span>
          </h1>
          <p className="opening-date">{event.dateLabel}</p>
          <Button variant="invitation" onClick={onOpen}>OPEN INVITATION <MoveRight aria-hidden="true" /></Button>
        </div>
      </div>
      {leaving && <ThreadMatchCut film={film} onDone={gone} onFallback={fade} />}
    </main>
  );
}

// Supply an optimized, silent MP4 here when a genuine cinematic video is available.
// Until then, real photographic scenes use restrained camera and lighting transitions.
// While `hold` is set the video waits on its first frame (the opening card is still handing over);
// `onVisible` then reports that frame is up, and playback starts the moment `hold` clears.
export function CinematicIntro({ onComplete, videoSrc, fallbackSrc, onVisible, hold = false }: { onComplete: () => void; videoSrc?: string; fallbackSrc?: string; onVisible?: (video?: HTMLVideoElement) => void; hold?: boolean }) {
  const [scene, setScene] = useState<"thread" | "arch">("thread");
  const [videoFailed, setVideoFailed] = useState(false);
  const [sourceIndex, setSourceIndex] = useState(0);
  // The project's own copy of the film first, the repository's copy when that store is absent.
  const filmSources = [videoSrc, fallbackSrc].filter((src): src is string => Boolean(src));
  const [videoStage, setVideoStage] = useState<"playing" | "holding" | "fading">("playing");
  const skipRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoStartedRef = useRef(false);
  const heldRef = useRef(false);
  const highlightRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLDivElement>(null);
  const usingVideo = !videoFailed && Boolean(filmSources[sourceIndex]);
  // A copy of the film that cannot be read hands over to the next one; only the last failure
  // gives the film up. The ref keeps the count right when several failures land in one tick.
  const sourceIndexRef = useRef(0);
  const failedSourceRef = useRef(-1);
  const advanceFilmSource = () => {
    // A broken copy announces itself twice — the error event and the rejected play() — and both
    // arrive while the element still points at that copy. Count the copy that actually failed,
    // not the index we have already moved on to, so one broken copy costs exactly one handover.
    const el = videoRef.current;
    const failing = String(el?.currentSrc || el?.src || "");
    const observed = filmSources.findIndex((src) => failing === src || failing.endsWith(src));
    const current = observed >= 0 ? observed : sourceIndexRef.current;
    if (failedSourceRef.current === current) return;
    failedSourceRef.current = current;
    const next = current + 1;
    if (next < filmSources.length) {
      sourceIndexRef.current = next;
      videoStartedRef.current = false;
      setSourceIndex(next);
    } else {
      setVideoFailed(true);
    }
  };

  // Tell the opening screen the photographic fallback is up instead of the film.
  useEffect(() => {
    if (!usingVideo) onVisible?.();
  }, [usingVideo, onVisible]);

  // The opening card has handed over: let the held film run from its first frame.
  useEffect(() => {
    if (hold || !heldRef.current) return;
    const playPromise = videoRef.current?.play?.();
    if (playPromise && typeof playPromise.catch === "function") playPromise.catch(() => undefined);
  }, [hold]);

  const handleVideoEnded = () => {
    setVideoStage((current) => (current === "playing" ? "holding" : current));
  };

  // Switching copies has to clear the previous one's failure first: an element still holding an
  // error rejects the next copy's play() before that copy has had a chance to load.
  const loadedIndexRef = useRef(0);
  useEffect(() => {
    if (!usingVideo || loadedIndexRef.current === sourceIndex) return;
    loadedIndexRef.current = sourceIndex;
    videoRef.current?.load?.();
  }, [sourceIndex, usingVideo]);

  useEffect(() => {
    skipRef.current?.focus();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onComplete();
      return;
    }
    if (usingVideo) {
      if (videoStage !== "playing") return;
      const playPromise = videoRef.current?.play?.();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((err: unknown) => {
          const name = err && typeof err === "object" && "name" in err ? (err as { name?: string }).name : undefined;
          if (name !== "AbortError") advanceFilmSource();
        });
      }
      const safetyTimer = window.setTimeout(() => {
        if (videoStartedRef.current) {
          handleVideoEnded();
        } else {
          advanceFilmSource();
        }
      }, 22000);
      return () => window.clearTimeout(safetyTimer);
    }
    const sceneTimer = window.setTimeout(() => setScene("arch"), 4500);
    const endTimer = window.setTimeout(onComplete, 15200);
    return () => { window.clearTimeout(sceneTimer); window.clearTimeout(endTimer); };
  }, [onComplete, usingVideo, videoStage, sourceIndex]);

  useEffect(() => {
    if (!usingVideo || videoStage === "playing") return;
    let cancelled = false;
    let holdTimer: number | undefined;
    let fadeTimer: number | undefined;

    if (videoStage === "holding") {
      const fontsReady = typeof document !== "undefined" && "fonts" in document && document.fonts?.ready
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();
      const holdPromise = new Promise<void>((resolve) => {
        holdTimer = window.setTimeout(resolve, 200);
      });

      Promise.all([fontsReady, holdPromise]).then(() => {
        if (!cancelled) setVideoStage("fading");
      });
    } else if (videoStage === "fading") {
      fadeTimer = window.setTimeout(() => {
        if (!cancelled) onComplete();
      }, 750);
    }

    return () => {
      cancelled = true;
      if (holdTimer !== undefined) window.clearTimeout(holdTimer);
      if (fadeTimer !== undefined) window.clearTimeout(fadeTimer);
    };
  }, [onComplete, usingVideo, videoStage]);

  // Keep the announcement locked to the paper: on every video frame, read the video clock and
  // apply the tracked perspective for that moment. No timers, so buffering cannot cause drift.
  useEffect(() => {
    if (!usingVideo) return;
    const video = videoRef.current;
    if (!video) return;
    type FrameVideo = HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: (now: number, meta: { mediaTime: number }) => void) => number;
      cancelVideoFrameCallback?: (id: number) => void;
    };
    const frameVideo = video as FrameVideo;
    let frameId: number | undefined;
    let rafId: number | undefined;
    let lastTime = 0;

    const draw = (time: number) => {
      lastTime = time;
      const fit = window.getComputedStyle(video).objectFit;
      const box = videoBox(video.clientWidth, video.clientHeight, fit);
      const transform = archMatrix3d(time, box);
      const reveal = announcementReveal(time).toFixed(4);
      for (const layer of [highlightRef.current, inkRef.current]) {
        if (!layer) continue;
        layer.style.transform = transform;
        layer.style.setProperty("--reveal", reveal);
      }
    };
    const currentTime = () => (video.ended ? ARCH_VIDEO.duration : video.currentTime || 0);
    const onFrame = (_now: number, meta: { mediaTime: number }) => {
      draw(video.ended ? ARCH_VIDEO.duration : meta.mediaTime);
      frameId = frameVideo.requestVideoFrameCallback?.(onFrame);
    };
    const onTick = () => {
      draw(currentTime());
      rafId = window.requestAnimationFrame(onTick);
    };
    const redraw = () => draw(Math.max(lastTime, currentTime()));

    draw(currentTime());
    if (frameVideo.requestVideoFrameCallback) frameId = frameVideo.requestVideoFrameCallback(onFrame);
    else rafId = window.requestAnimationFrame(onTick);
    video.addEventListener("ended", redraw);
    window.addEventListener("resize", redraw);
    return () => {
      if (frameId !== undefined) frameVideo.cancelVideoFrameCallback?.(frameId);
      if (rafId !== undefined) window.cancelAnimationFrame(rafId);
      video.removeEventListener("ended", redraw);
      window.removeEventListener("resize", redraw);
    };
  }, [usingVideo]);

  const introClass = usingVideo
    ? `intro video-intro${videoStage === "fading" ? " video-handoff" : ""}`
    : "intro arch-intro";

  return (
    <div className={introClass} role="dialog" aria-modal="true" aria-label="Opening your invitation">
      {usingVideo ? (
        <>
        <video
          ref={videoRef}
          src={filmSources[sourceIndex]}
          poster={thread}
          crossOrigin="anonymous"
          autoPlay
          muted
          playsInline
          preload="auto"
          onPlaying={() => {
            videoStartedRef.current = true;
            const video = videoRef.current;
            if (heldRef.current || !video) return;
            if (!hold) { onVisible?.(video); return; }
            // Started inside the tap so phones allow it; now wait on frame one for the handover.
            heldRef.current = true;
            video.pause();
            if (video.currentTime > 0) {
              video.addEventListener("seeked", () => onVisible?.(video), { once: true });
              video.currentTime = 0;
            } else {
              onVisible?.(video);
            }
          }}
          onEnded={handleVideoEnded}
          onError={() => {
            // One copy of the film that cannot be read only means the next one is tried; the
            // photographic sequence stands in when neither of them can.
            advanceFilmSource();
          }}
        />
        <ArchAnnouncement highlightRef={highlightRef} inkRef={inkRef} />
        </>
      ) : (
        <>
          <img className="intro-image thread-scene" src={thread} width={1024} height={1536} alt="Champagne-gold thread across ivory silk and embossed cotton paper" onError={onComplete} />
          <svg className="moving-thread" viewBox="0 0 400 1000" preserveAspectRatio="none" aria-hidden="true"><path d="M80 1000 C20 830 320 760 200 600 S80 380 200 230 S250 80 200 0" /></svg>
          <div className="arch-camera-stage">
            <div className="architectural-invitation">
              <img className="arch-paper-scene" src={arch} width={1024} height={1536} alt="Champagne-brass Islamic arch around embossed ivory cotton paper, surrounded by satin folds and warm natural sunlight" onError={onComplete} />
              <ArchComposition />
            </div>
          </div>
          <div className="intro-vignette" />
          {scene === "thread" && <div className="intro-caption">A golden thread. A beautiful beginning.</div>}
        </>
      )}
      <div className="intro-skip"><Button variant="invitation" ref={skipRef} onClick={onComplete}>Skip Intro <SkipForward aria-hidden="true" /></Button></div>
    </div>
  );
}

export function InvitationLetter() {
  return (
    <section className="letter-section" id="invitation" aria-label="Your formal invitation">
      <article className="letter">
        <FoilDefs />
        <div className="letter-frame" aria-hidden="true" />
        {(["tl", "tr", "br", "bl"] as const).map(corner => <EngravedCorner key={corner} position={corner} />)}
        <FiligreeCrest className="letter-crest crest-top" />
        <FiligreeCrest className="letter-crest crest-bottom" />
        <div className="letter-body">
          <p className="blessing-line">{bismillah}</p>
          <p className="letter-intro">With the blessings of the Almighty,<br />and with immense joy and gratitude,</p>
          <p className="families-label">Together with their families,</p>
          <OrnateDivider />
          <div className="couple-frame">
            <h2 className="letter-name">{event.bride}</h2>
            <p className="parent-line">Daughter of {event.brideParents}</p>
            <p className="letter-and">and</p>
            <h2 className="letter-name">{event.groom}</h2>
            <p className="parent-line">Son of {event.groomParents}</p>
          </div>
          <OrnateDivider />
          <p className="letter-label">The Nikah</p>
          <p className="letter-request">Request the pleasure of your presence and blessings at their Nikah ceremony.</p>
          <div className="letter-facts">
            <div className="letter-fact">
              <p className="letter-label">Date &amp; Time</p>
              <p className="letter-date">{event.dateLabel}</p>
              <p className="letter-time">Nikah Ceremony — {event.timeLabel}<br />{event.hoursLabel.replace("–", " – ")}</p>
            </div>
            <div className="letter-fact">
              <p className="letter-label">Venue</p>
              <p className="letter-venue">{event.venue}, {event.location}</p>
            </div>
          </div>
          <OrnateDivider />
          <p className="letter-note">Your presence and duas will make this occasion even more meaningful.</p>
          <p className="letter-regards">With love and regards,</p>
          <p className="compliments">{event.compliments}</p>
        </div>
      </article>
    </section>
  );
}

export function Countdown() {
  const [time, setTime] = useState<ReturnType<typeof getCountdown> | null>(null);
  useEffect(() => {
    const update = () => setTime(getCountdown(Date.now()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <section className="countdown-section" aria-label="Countdown to the Nikah">
      <p className="section-label">A BEAUTIFUL BEGINNING</p>
      <h2 className="section-title">{time?.status === "started" ? "The celebration has begun" : time?.status === "ended" ? "A beginning to cherish" : "Counting the moments"}</h2>
      {(!time || time.status === "upcoming") && <div className="countdown-grid" role="timer" aria-label="Time until the Nikah">
        {(["days", "hours", "minutes", "seconds"] as const).map(unit => <div className="countdown-unit" key={unit}><span className="countdown-number">{time ? String(time[unit]).padStart(2, "0") : "—"}</span><span className="countdown-label">{unit.toUpperCase()}</span></div>)}
      </div>}
      <p className="countdown-date">{event.dateLabel} · {event.timeLabel}<br />{event.timezone} · Indian Standard Time</p>
    </section>
  );
}

export function EventDetails() {
  return (
    <section className="details-section" id="celebration">
      <div className="details-inner">
        <div>
          <p className="section-label">THE CELEBRATION</p>
          <h2 className="section-title">A day to remember</h2>
          <div className="event-row"><CalendarDays aria-hidden="true" /><div><h3>{event.dateLabel}</h3><p>A joyful gathering with family and loved ones</p></div></div>
          <div className="event-row"><Clock3 aria-hidden="true" /><div><h3>Nikah Ceremony — {event.timeLabel}</h3><p>Event hours — {event.hoursLabel}<br />Indian Standard Time</p></div></div>
        </div>
        <VenueMap />
      </div>
    </section>
  );
}

function VenueMap() {
  return (
    <div className="venue-panel" id="venue">
      <p className="section-label">THE VENUE</p>
      <MapPin className="venue-mark" aria-hidden="true" />
      <h2 className="venue-name">{event.venue}</h2>
      <p className="venue-location">{event.location}</p>
      <Button variant="champagne" asChild><a href={event.mapsUrl} target="_blank" rel="noopener noreferrer">Get Directions <ArrowUpRight aria-hidden="true" /></a></Button>
      <a className="map-fallback" href={event.mapsUrl} target="_blank" rel="noopener noreferrer">View location on Google Maps</a>
    </div>
  );
}

function CalendarButton() {
  function download() {
    const url = URL.createObjectURL(new Blob([createCalendar()], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "fathima-rinsha-anjoom-irshad-nikah.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <Button variant="editorial" onClick={download}><Download aria-hidden="true" /> Add to Calendar</Button>;
}

function WhatsAppShare() {
  const [href, setHref] = useState<string>();
  useEffect(() => { setHref(whatsappUrl(window.location.href.split("#")[0] ?? window.location.href)); }, []);
  return <Button variant="editorial" asChild><a href={href} aria-disabled={!href} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" /> Share on WhatsApp</a></Button>;
}

export function InvitationActions() {
  return <section className="actions-section"><p className="section-label">WITH YOU, IT MEANS MORE</p><h2 className="section-title">Keep the date close</h2><div className="action-buttons"><CalendarButton /><WhatsAppShare /></div></section>;
}

export function DuaSection() {
  return <footer className="dua-section"><p className="dua-translation">{dua}</p><FineDivider /><p className="closing-names">{coupleNames}</p><p className="closing-date">{event.dateLabel}</p><Button variant="link" asChild className="mt-6"><a href="#invitation" aria-label="Return to the invitation"><ArrowDown className="rotate-180" aria-hidden="true" /></a></Button></footer>;
}