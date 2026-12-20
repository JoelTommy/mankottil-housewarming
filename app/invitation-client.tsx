"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { event } from "./config";
import type { DateStrings } from "./dates";

// ── twinkling gold stars on the ivory paper (kept to ten: phones composite fewer layers) ──
const STAR_PATH =
  "M12 0C12.9 6.6 16.5 10.2 24 12C16.5 13.8 12.9 17.4 12 24C11.1 17.4 7.5 13.8 0 12C7.5 10.2 11.1 6.6 12 0Z";

type StarSpec = { x: number; y: number; s: number; d: number; gold?: boolean };

const STARS: StarSpec[] = [
  { x: 8, y: 10, s: 14, d: 0, gold: true },
  { x: 88, y: 8, s: 18, d: 0.6 },
  { x: 74, y: 21, s: 11, d: 2.2, gold: true },
  { x: 6, y: 44, s: 17, d: 2.8, gold: true },
  { x: 94, y: 39, s: 13, d: 1.1 },
  { x: 16, y: 66, s: 11, d: 0.3 },
  { x: 90, y: 62, s: 15, d: 1.9, gold: true },
  { x: 78, y: 80, s: 10, d: 3.1 },
  { x: 46, y: 91, s: 12, d: 2 },
  { x: 58, y: 12, s: 12, d: 0.9, gold: true },
];

function Star({ x, y, s, d, gold }: StarSpec) {
  const style = {
    left: `${x}%`,
    top: `${y}%`,
    width: s,
    height: s,
    "--d": `${d}s`,
  } as CSSProperties;
  return (
    <span className={gold ? "star star-gold" : "star"} style={style} aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d={STAR_PATH} fill="currentColor" />
      </svg>
    </span>
  );
}

function PinIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 21s-7-5.4-7-11a7 7 0 1 1 14 0c0 5.6-7 11-7 11Z" />
      <circle cx="12" cy="10" r="2.6" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 4v15M6 13l6 6 6-6" />
    </svg>
  );
}

function Stamp() {
  const holes: Array<[number, number]> = [];
  for (let x = 4; x < 44; x += 8) holes.push([x, 0], [x, 54]);
  for (let y = 4; y < 54; y += 8) holes.push([0, y], [44, y]);
  return (
    <svg className="stamp" viewBox="0 0 44 54" aria-hidden="true">
      <defs>
        <mask id="stamp-perf">
          <rect width="44" height="54" fill="#fff" />
          {holes.map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="2.6" fill="#000" />
          ))}
        </mask>
      </defs>
      <g mask="url(#stamp-perf)">
        <rect width="44" height="54" fill="#fbf7ee" />
        <rect x="3.5" y="3.5" width="37" height="47" fill="none" stroke="#1e5a3c" strokeWidth="1" />
        <path
          d="M11 25 22 15l11 10M14 24v14h16V24M19.5 38v-7h5v7"
          fill="none"
          stroke="#123a27"
          strokeWidth="1.7"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path d="M14 44h16M17 47.5h10" fill="none" stroke="#6f4520" strokeWidth="1.1" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function Postmark() {
  return (
    <svg className="postmark" viewBox="0 0 76 40" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.3">
        <circle cx="56" cy="20" r="15" />
        <circle cx="56" cy="20" r="10.5" />
        <path d="M4 12c6-4 12 4 18 0s12 4 18 0M2 20c6-4 12 4 18 0s12 4 18 0M6 28c6-4 12 4 18 0s12 4 18 0" />
      </g>
    </svg>
  );
}

function MapsButton({ className = "btn" }: { className?: string }) {
  return (
    <a
      className={className}
      href={event.mapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Get directions to ${event.house} on Google Maps (opens in a new tab)`}
    >
      <PinIcon />
      <span>Get directions</span>
    </a>
  );
}

type LottieAnim = {
  play: () => void;
  pause: () => void;
  goToAndStop: (value: number, isFrame?: boolean) => void;
};
type LottieGlobal = { lottie?: { loadAnimation: (o: object) => LottieAnim } };

// Grade the family Lottie's palette into Ivory & Teak: rose → green, slate → deep teak.
const MASCOT_GRADE: Record<string, number[]> = {
  "0.8706,0.3491,0.4": [0.1176, 0.3529, 0.2353],
  "0.18,0.2,0.22": [0.5412, 0.3529, 0.1686],
};

function gradeMascot(node: unknown): void {
  if (Array.isArray(node)) {
    if (node.length === 3 && node.every((v) => typeof v === "number")) {
      const hit = MASCOT_GRADE[node.join(",")];
      if (hit) node.splice(0, 3, ...hit);
      return;
    }
    node.forEach(gradeMascot);
  } else if (node && typeof node === "object") {
    Object.values(node).forEach(gradeMascot);
  }
}

const item = (i: number) => ({ "--i": i }) as CSSProperties;

const NOSCRIPT_CSS =
  ".reveal,.reveal-left,.reveal-pop{opacity:1!important;transform:none!important}" +
  ".cover{display:none!important}" +
  ".cover-art,.cue svg,.sky,.star,.fill,.art img{transform:none!important}" +
  ".invite-glow{display:none!important}";

// Lets the cue tear the lid open before React hydrates, doing exactly what unlock() does.
const PRE_HYDRATE_UNLOCK =
  "(function(){var b=document.querySelector('.cover .cue');if(!b)return;" +
  "b.addEventListener('click',function(){" +
  "var h=document.documentElement,c=document.querySelector('.cover'),p=document.querySelector('.page-body');" +
  "if(!h.classList.contains('cover-on')||!c)return;" +
  "window.__mkUnlocked=true;" +
  "try{sessionStorage.setItem('mk-cover','1')}catch(e){}" +
  "if(p)p.removeAttribute('inert');" +
  "var r=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;" +
  "if(r){h.classList.remove('cover-on','cover-opening');window.scrollTo(0,0);return}" +
  "h.classList.add('cover-opening');" +
  "c.setAttribute('data-opening','');" +
  "setTimeout(function(){h.classList.remove('cover-on','cover-opening');c.removeAttribute('data-opening');window.scrollTo(0,0)},600)" +
  "},{once:true})})();";

export default function InvitationClient({ dateStrings: d }: { dateStrings: DateStrings }) {
  const coverRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const famRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLElement>(null);
  const topRef = useRef<HTMLElement>(null);
  const busyRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const [covered, setCovered] = useState(false);
  const [opening, setOpening] = useState(false);

  // The cover is a one-time gate for a fresh tab: the inline script in the
  // layout adds .cover-on only when sessionStorage has no unlock flag yet.
  useEffect(() => {
    const w = window as unknown as { __mkUnlocked?: boolean };
    if (w.__mkUnlocked) return;
    if (document.documentElement.classList.contains("cover-on")) setCovered(true);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  // One-shot unlock: the lid lifts away, then the cover is removed for good.
  // Nothing is tied to scroll, so scrolling back up never brings it back.
  const unlock = useCallback(() => {
    if (busyRef.current) return;
    const root = document.documentElement;
    if (!root.classList.contains("cover-on")) return;
    busyRef.current = true;
    root.classList.add("cover-opening");
    try {
      sessionStorage.setItem("mk-cover", "1");
    } catch {
      /* storage blocked: the cover simply shows again next visit */
    }
    const finish = () => {
      timerRef.current = null;
      busyRef.current = false;
      root.classList.remove("cover-on", "cover-opening");
      setOpening(false);
      setCovered(false);
      window.scrollTo(0, 0);
      const body = document.querySelector(".page-body");
      if (body) body.removeAttribute("inert");
      topRef.current?.focus({ preventScroll: true });
    };
    const hasMM = typeof window.matchMedia === "function";
    if (hasMM && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    setOpening(true);
    timerRef.current = window.setTimeout(finish, 600);
  }, []);

  // Unlock gestures on the cover: swipe up, scroll down, arrow keys, or the cue.
  useEffect(() => {
    if (!covered) return;
    const cover = coverRef.current;
    if (!cover) return;
    let startY = 0;
    let tracking = false;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) {
        tracking = false;
        return;
      }
      startY = e.touches[0].clientY;
      tracking = true;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!tracking || !e.touches[0]) return;
      if (e.touches[0].clientY - startY < -34) {
        tracking = false;
        unlock();
      }
    };
    const onTouchEnd = () => {
      tracking = false;
    };
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 8) unlock();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        unlock();
      }
    };
    cover.addEventListener("touchstart", onTouchStart, { passive: true });
    cover.addEventListener("touchmove", onTouchMove, { passive: true });
    cover.addEventListener("touchend", onTouchEnd, { passive: true });
    cover.addEventListener("touchcancel", onTouchEnd, { passive: true });
    cover.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      cover.removeEventListener("touchstart", onTouchStart);
      cover.removeEventListener("touchmove", onTouchMove);
      cover.removeEventListener("touchend", onTouchEnd);
      cover.removeEventListener("touchcancel", onTouchEnd);
      cover.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    };
  }, [covered, unlock]);

  // Top thread only: one transform write per scroll frame, layout measured on
  // load / resize. The cover, star sky and section art no longer move on scroll.
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const root = document.documentElement;
    const supportsSvh =
      typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("height", "100svh");
    let max = 1;
    let last = -1;
    let raf = 0;
    const measure = () => {
      const vh = window.innerHeight || root.clientHeight || 1;
      if (!supportsSvh) root.style.setProperty("--vh", (vh * 0.01).toFixed(2) + "px");
      max = Math.max(1, root.scrollHeight - vh);
    };
    const update = () => {
      raf = 0;
      const y = window.pageYOffset || root.scrollTop || 0;
      const prog = Math.min(1, Math.max(0, y / max));
      if (Math.abs(prog - last) > 0.001) {
        last = prog;
        bar.style.transform = "scaleX(" + prog.toFixed(4) + ")";
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    measure();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    let ro: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      ro = new ResizeObserver(onResize);
      ro.observe(document.body);
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      ro?.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Sections rise into view as they are scrolled to.
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    const hasMM = typeof window.matchMedia === "function";
    const reduce = hasMM && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Family mascot: loading shows the static sketch (breathing), success swaps
  // in the graded Lottie, failure leaves the static sketch in place. The
  // player is fetched only when the finale comes near the viewport.
  useEffect(() => {
    const famEl = famRef.current;
    const foot = footRef.current;
    if (!famEl || !foot) return;
    const hasMM = typeof window.matchMedia === "function";
    const still = hasMM && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let fam: LottieAnim | null = null;
    let io: IntersectionObserver | null = null;
    let loader: IntersectionObserver | null = null;
    let cancelled = false;
    let script: HTMLScriptElement | null = null;

    const boot = () => {
      if (cancelled) return;
      const lottie = (window as unknown as LottieGlobal).lottie;
      if (!lottie) {
        famEl.classList.add("failed");
        return;
      }
      fetch("/generated/family-mascot.json")
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error("mascot fetch failed"))))
        .then((data: unknown) => {
          if (cancelled) return;
          gradeMascot(data);
          while (famEl.firstChild) famEl.removeChild(famEl.firstChild);
          fam = lottie.loadAnimation({
            container: famEl,
            renderer: "svg",
            loop: true,
            autoplay: false,
            animationData: data,
          });
          famEl.classList.add("ready");
          if (still || !("IntersectionObserver" in window)) {
            fam.goToAndStop(60, true);
            return;
          }
          io = new IntersectionObserver(
            (es) =>
              es.forEach((e) => {
                if (!fam) return;
                if (e.isIntersecting) fam.play();
                else fam.pause();
              }),
            { threshold: 0.15 },
          );
          io.observe(foot);
        })
        .catch(() => famEl.classList.add("failed"));
    };

    const start = () => {
      if ((window as unknown as LottieGlobal).lottie) {
        boot();
        return;
      }
      script = document.createElement("script");
      script.src = "/vendor/lottie_light.min.js";
      script.async = true;
      script.onload = boot;
      script.onerror = () => famEl.classList.add("failed");
      document.body.appendChild(script);
    };

    if ("IntersectionObserver" in window) {
      loader = new IntersectionObserver(
        (es) => {
          if (es.some((e) => e.isIntersecting)) {
            if (loader) {
              loader.disconnect();
              loader = null;
            }
            start();
          }
        },
        { rootMargin: "500px 0px" },
      );
      loader.observe(foot);
    } else {
      start();
    }

    return () => {
      cancelled = true;
      if (loader) loader.disconnect();
      if (io) io.disconnect();
      if (fam) fam.pause();
      if (script && script.parentNode) script.parentNode.removeChild(script);
    };
  }, []);

  return (
    <main className="page">
      <a className="skip" href="#top">
        Skip to the invitation
      </a>
      <div className="progress" ref={barRef} aria-hidden="true" />

      <div className="sky" aria-hidden="true">
        {STARS.map((s, i) => (
          <Star key={i} {...s} />
        ))}
      </div>

      <div className="page-body" inert={covered || undefined}>
        {/* ── the invitation: the first screen, revealed when the cover lifts ── */}
        <section
          className="invite"
          id="top"
          ref={topRef}
          tabIndex={-1}
          aria-label="The invitation"
        >
          <div className="invite-glow" aria-hidden="true" />

          <div className="invite-panel" id="invite" role="region" aria-label="The invitation">
            <Stamp />
            <Postmark />
            <span className="tape" aria-hidden="true" />
            <p className="kicker">You&rsquo;re invited</p>
            <h2 className="invite-title">
              {event.inviteEn[0]} <em>{event.inviteEn[1]}</em>
            </h2>
            <dl className="facts">
              <div className="fact">
                <dt>Date</dt>
                <dd>
                  {d.weekdayEn}, {d.dayEn} {d.monthYearEn}
                </dd>
              </div>
              <div className="fact">
                <dt>Time</dt>
                <dd>
                  {event.timeLabelEn}
                  <span>{event.dinnerEn}</span>
                </dd>
              </div>
              <div className="fact">
                <dt>Venue</dt>
                <dd>
                  {event.house}
                  <span>
                    {event.place}, {event.district}
                  </span>
                </dd>
              </div>
            </dl>
            <MapsButton />
          </div>
        </section>

        {/* ── the evening: 5:00 and 5:30, with the dinner table ── */}
        <section className="sec evening" id="evening">
          <div className="fill fill-evening" aria-hidden="true">
            <Image src="/generated/ref-arches-green.png" alt="" width={900} height={1599} />
          </div>
          <div className="sec-in">
            <div className="evening-copy">
              <div className="reveal reveal-left">
                <p className="kicker">The Evening</p>
                <h2 className="sec-title">
                  From <em>five o&rsquo;clock</em>
                </h2>
              </div>
              <ul className="timeline">
                <li className="reveal reveal-left" style={item(1)}>
                  <span className="t-time">
                    5:00<small>PM onwards</small>
                  </span>
                  <div>
                    <p className="t-en">The evening begins</p>
                    <p className="t-desc">Arrival and greetings at the house.</p>
                  </div>
                </li>
                <li className="reveal reveal-left" style={item(2)}>
                  <span className="t-time">
                    5:30<small>PM onwards</small>
                  </span>
                  <div>
                    <p className="t-en">Dinner is served</p>
                    <p className="t-desc">A hearty dinner, with plenty to go around.</p>
                  </div>
                </li>
              </ul>
            </div>

            <figure className="art art-dinner reveal reveal-pop" style={item(3)}>
              <Image
                src="/generated/dinner-table-wood.png"
                alt="Teak line drawing of a dinner table set with candles, glasses, grapes and plates"
                width={1110}
                height={832}
                sizes="(min-width: 900px) 540px, 92vw"
              />
            </figure>
          </div>
        </section>

        {/* ── the venue: the house sketch, address and route ── */}
        <section className="sec venue" id="venue">
          <div className="fill fill-venue" aria-hidden="true">
            <Image src="/generated/ref-circles-wood.png" alt="" width={406} height={1192} />
          </div>
          <div className="sec-in">
            <header className="sec-head reveal reveal-pop">
              <p className="kicker">The Venue</p>
              <h2 className="sec-title">
                Find your <em>way</em>
              </h2>
            </header>

            <figure className="art venue-art reveal reveal-pop" style={item(1)}>
              <Image
                src="/generated/house-green.png"
                alt="Green line sketch of Mankottil House among palms"
                width={1100}
                height={1335}
                sizes="(min-width: 900px) 400px, 88vw"
              />
            </figure>

            <address className="addr reveal" style={item(2)}>
              <p className="addr-house">{event.house}</p>
              <p>
                {event.place}
                <br />
                {event.district}
              </p>
            </address>
            <p className="addr-pin reveal" style={item(3)}>
              <PinIcon />
              Pin saved for Mutholapuram, Elanji
            </p>
            <MapsButton className="btn reveal" />
          </div>
        </section>

        {/* ── finale: the family animation and the hosts ── */}
        <footer className="finale" id="finale" ref={footRef}>
          <div className="fill fill-finale-tile" aria-hidden="true">
            <Image src="/generated/ref-tile-wood.jpg" alt="" width={600} height={600} />
          </div>
          <div className="fill fill-finale-checker" aria-hidden="true">
            <Image src="/generated/ref-checker-green.png" alt="" width={768} height={1364} />
          </div>
          <div className="finale-in">
            <div className="finale-rule reveal" aria-hidden="true" />
            <p className="kicker reveal" style={item(1)}>
              With love
            </p>
            <p className="finale-en reveal" style={item(2)}>
              {event.hosts}
            </p>
            <div className="mascots reveal reveal-pop" style={item(3)} aria-hidden="true">
              <div className="fam" ref={famRef} />
              <svg className="fam-fallback" viewBox="0 0 120 90">
                <path d="M12 46 L60 14 L108 46" />
                <path d="M24 42 V76 H96 V42" />
                <path d="M52 76 V56 H68 V76" />
                <circle cx="34" cy="54" r="4" />
                <circle cx="86" cy="54" r="4" />
                <path d="M6 80 H114" />
                <path d="M104 16 v8 M100 20 h8" />
              </svg>
            </div>
            <p className="finale-note reveal" style={item(4)}>
              Housewarming
            </p>
            <p className="finale-date reveal" style={item(5)}>
              {d.dayEn} {d.monthYearEn} &nbsp;·&nbsp; {event.house}, {event.place}
            </p>
            <a className="finale-top reveal" href="#top" style={item(6)}>
              Back to the top ↑
            </a>
          </div>
        </footer>
      </div>

      {/* ── cover: a one-time lid over the invitation, lifted once and gone ── */}
      <div
        className="cover"
        ref={coverRef}
        data-opening={opening ? "" : undefined}
        role="dialog"
        aria-modal="true"
        aria-label="Housewarming invitation cover"
      >
        <div className="lid">
          <div className="lid-frame" aria-hidden="true" />

          <div className="cover-face">
            <p className="eyebrow">Ernakulam &middot; Kerala</p>

            <figure className="cover-art">
              <Image
                src="/generated/house-green-cover.png"
                alt="Green line sketch of Mankottil House among palms"
                width={1100}
                height={1335}
                priority
                sizes="(min-width: 900px) 240px, 50vw"
              />
            </figure>

            <h1 className="hero-title" aria-label="Housewarming">
              <span className="ht-w ht-a" aria-hidden="true">House</span>
              <span className="ht-w ht-b" aria-hidden="true">warming</span>
            </h1>

            <p className="lid-date">
              {d.weekdayEn}, {d.dayEn} {d.monthYearEn}
            </p>

            <dl className="sched">
              {event.schedule.map((row) => (
                <div className="sched-row" key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>

            <div className="cover-cta">
              <MapsButton />
            </div>

            <button type="button" className="cue" onClick={unlock}>
              <span>Scroll to open the invitation</span>
              <ChevronIcon />
            </button>
            {/* Lets the cue lift the lid before React hydrates. */}
            <script dangerouslySetInnerHTML={{ __html: PRE_HYDRATE_UNLOCK }} />
          </div>
        </div>
      </div>

      <noscript>
        <style>{NOSCRIPT_CSS}</style>
      </noscript>
    </main>
  );
}
