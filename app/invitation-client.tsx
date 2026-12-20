"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import { event } from "./config";
import type { DateStrings } from "./dates";

// ── twinkling stars on the velvet night ──────────────────────────────
const STAR_PATH =
  "M12 0C12.9 6.6 16.5 10.2 24 12C16.5 13.8 12.9 17.4 12 24C11.1 17.4 7.5 13.8 0 12C7.5 10.2 11.1 6.6 12 0Z";

type StarSpec = { x: number; y: number; s: number; d: number; depth: number; red?: boolean };

const STARS: StarSpec[] = [
  { x: 8, y: 10, s: 14, d: 0, depth: 1, red: true },
  { x: 22, y: 27, s: 10, d: 1.4, depth: 0.7 },
  { x: 88, y: 8, s: 18, d: 0.6, depth: 1.1 },
  { x: 74, y: 21, s: 11, d: 2.2, depth: 0.6, red: true },
  { x: 94, y: 39, s: 13, d: 1.1, depth: 1 },
  { x: 6, y: 44, s: 17, d: 2.8, depth: 1.1, red: true },
  { x: 16, y: 66, s: 11, d: 0.3, depth: 0.8 },
  { x: 90, y: 62, s: 15, d: 1.9, depth: 1, red: true },
  { x: 78, y: 80, s: 10, d: 3.1, depth: 0.7 },
  { x: 8, y: 88, s: 13, d: 1.2, depth: 1, red: true },
  { x: 34, y: 6, s: 9, d: 2.5, depth: 0.6 },
  { x: 58, y: 12, s: 12, d: 0.9, depth: 0.9, red: true },
  { x: 46, y: 91, s: 12, d: 2, depth: 0.8 },
  { x: 64, y: 94, s: 9, d: 0.5, depth: 0.6, red: true },
  { x: 28, y: 50, s: 8, d: 3.4, depth: 0.6 },
  { x: 96, y: 87, s: 12, d: 1.6, depth: 1 },
  { x: 52, y: 42, s: 8, d: 2.6, depth: 0.5, red: true },
  { x: 40, y: 74, s: 9, d: 0.2, depth: 0.7 },
];

function Star({ x, y, s, d, red }: StarSpec) {
  const style = {
    left: `${x}%`,
    top: `${y}%`,
    width: s,
    height: s,
    "--d": `${d}s`,
  } as CSSProperties;
  return (
    <span className={red ? "star star-red" : "star"} style={style} aria-hidden="true">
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

// Grade the family Lottie's palette into Velvet & Gold: rose → gold, slate → cream.
const MASCOT_GRADE: Record<string, number[]> = {
  "0.8706,0.3491,0.4": [0.9098, 0.7686, 0.4863],
  "0.18,0.2,0.22": [0.9529, 0.9137, 0.8392],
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
  ".cover{height:auto!important}" +
  ".cover-stage{position:relative!important;height:auto!important;display:block!important;overflow:visible!important}" +
  ".lid{transform:none!important;border-radius:0!important;box-shadow:none!important;visibility:visible!important;padding:48px 20px!important}" +
  ".cover-inside{display:block!important;overflow:visible!important;padding:0 0 48px!important}" +
  ".cover-face{opacity:1!important;transform:none!important;visibility:visible!important;pointer-events:auto!important;margin:0 auto}" +
  ".cover-art,.cue svg,.sky,.star,.fill,.art img{transform:none!important}" +
  ".invite-glow{display:none!important}" +
  ".invite-panel{visibility:visible!important;opacity:1!important;transform:none!important;margin:0 auto!important}";

const LID_STARS = STARS.filter((_, i) => i % 3 !== 1);

export default function InvitationClient({ dateStrings: d }: { dateStrings: DateStrings }) {
  const coverRef = useRef<HTMLElement>(null);
  const skyRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const famRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLElement>(null);

  const openInvite = () => {
    const anchor = document.getElementById("open");
    if (!anchor) return;
    const y =
      anchor.getBoundingClientRect().top +
      (window.pageYOffset || document.documentElement.scrollTop || 0);
    window.scrollTo(0, y);
  };

  // Scroll drives the pinned cover (lift, part, panel rise), the star drift,
  // the top thread and the artwork parallax. Layout is measured on load and
  // resize rather than every frame so phones stay smooth.
  useEffect(() => {
    const cover = coverRef.current;
    const sky = skyRef.current;
    const bar = barRef.current;
    if (!cover || !sky || !bar) return;

    const root = document.documentElement;
    const hasMM = typeof window.matchMedia === "function";
    const reduce = hasMM && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stage = cover.querySelector<HTMLElement>(".cover-stage");
    const supportsSvh =
      typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("height", "100svh");
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]")).map(
      (el) => ({ el, top: 0, height: 0, last: -9 }),
    );
    let vh = window.innerHeight || root.clientHeight || 1;
    let coverTop = 0;
    let range = 1;
    let max = 1;
    let isOpen = false;
    let isClosed = true;
    let lastP = -1;
    let lastQ = -1;
    let lastY = -1;
    let raf = 0;

    const measure = () => {
      vh = window.innerHeight || root.clientHeight || 1;
      if (!supportsSvh) root.style.setProperty("--vh", (vh * 0.01).toFixed(2) + "px");
      const y = window.pageYOffset || root.scrollTop || 0;
      max = Math.max(1, root.scrollHeight - vh);
      coverTop = cover.getBoundingClientRect().top + y;
      const stageH = stage ? stage.offsetHeight : vh;
      range = Math.max(1, cover.offsetHeight - stageH);
      for (const s of sections) {
        const r = s.el.getBoundingClientRect();
        s.top = r.top + y;
        s.height = r.height;
      }
    };

    const update = () => {
      raf = 0;
      const y = window.pageYOffset || root.scrollTop || 0;
      const prog = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      bar.style.setProperty("--prog", prog.toFixed(4));

      if (reduce) return;

      if (y !== lastY) {
        lastY = y;
        sky.style.setProperty("--sy", String(Math.round(y)));
      }

      const p = Math.min(1, Math.max(0, (y - coverTop) / range));
      const q = Math.min(1, Math.max(0, (p - 0.05) / 0.55));
      if (Math.abs(p - lastP) > 0.0005) {
        lastP = p;
        cover.style.setProperty("--p", p.toFixed(4));
      }
      if (Math.abs(q - lastQ) > 0.0005) {
        lastQ = q;
        cover.style.setProperty("--q", q.toFixed(4));
      }
      const open = p > 0.86;
      if (open !== isOpen) {
        isOpen = open;
        if (open) cover.setAttribute("data-open", "1");
        else cover.removeAttribute("data-open");
      }
      const closed = p < 0.03;
      if (closed !== isClosed) {
        isClosed = closed;
        if (closed) cover.setAttribute("data-closed", "");
        else cover.removeAttribute("data-closed");
      }

      for (const s of sections) {
        const c = (s.top + s.height / 2 - y - vh / 2) / vh;
        const par = Math.max(-1.2, Math.min(1.2, c));
        if (Math.abs(par - s.last) > 0.002) {
          s.last = par;
          s.el.style.setProperty("--par", par.toFixed(3));
        }
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      lastP = -1;
      lastQ = -1;
      for (const s of sections) s.last = -9;
      update();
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
      <a className="skip" href="#open">
        Skip to the invitation
      </a>
      <div className="progress" ref={barRef} aria-hidden="true" />

      <div className="sky" ref={skyRef} aria-hidden="true">
        {STARS.map((s, i) => (
          <Star key={i} {...s} />
        ))}
      </div>

      {/* ── cover: the Evening Card lid; one swipe lifts it off the velvet invitation ── */}
      <section
        className="cover"
        id="top"
        ref={coverRef}
        data-closed=""
        aria-label="Housewarming invitation"
      >
        <span className="open-anchor" id="open" aria-hidden="true" />

        <div className="cover-stage">
          {/* the velvet side, waiting under the lid */}
          <div className="cover-inside">
            <div className="invite-glow" aria-hidden="true" />

            <div className="invite-panel" id="invite" role="region" aria-label="The invitation">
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
          </div>

          {/* the lid: wine-black rose cover that lifts away like a cover */}
          <div className="lid">
            <div className="lid-stars" aria-hidden="true">
              {LID_STARS.map((s, i) => (
                <Star key={i} {...s} />
              ))}
            </div>
            <div className="lid-frame" aria-hidden="true" />

            <div className="cover-face">
              <p className="eyebrow">Ernakulam &middot; Kerala</p>

              <figure className="cover-art">
                <Image
                  src="/generated/house-gold-duotone.jpg"
                  alt="Rose line sketch of Mankottil House among palms"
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

              <button type="button" className="cue" onClick={openInvite}>
                <span>Scroll to open the invitation</span>
                <ChevronIcon />
              </button>
              {/* Lets the cue work before React hydrates: scrolls to the #open anchor. */}
              <script
                dangerouslySetInnerHTML={{
                  __html:
                    "(function(){var b=document.querySelector('button.cue');if(!b)return;b.addEventListener('click',function(){var o=document.getElementById('open');if(o)o.scrollIntoView();},{once:true});})();",
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── the evening: 5:00 and 5:30, with the dinner table ── */}
      <section className="sec evening" id="evening" data-parallax>
        <div className="fill fill-evening" aria-hidden="true">
          <Image src="/generated/ref-arches.png" alt="" width={900} height={1599} />
        </div>
        <div className="sec-in">
          <div className="evening-copy">
            <div className="reveal reveal-left">
              <p className="kicker">The Evening</p>
              <h2 className="sec-title">
                From <em>five o&rsquo;clock</em>
              </h2>
              <p className="sec-lead">
                The house opens at five and dinner is served from half past. Arrive when you can —
                the table stays laid through the evening.
              </p>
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
              src="/generated/dinner-table-gold.png"
              alt="Gold line drawing of a dinner table set with candles, glasses, grapes and plates"
              width={1110}
              height={832}
              sizes="(min-width: 900px) 540px, 92vw"
            />
          </figure>
        </div>
      </section>

      {/* ── the venue: the house sketch, address and route ── */}
      <section className="sec venue" id="venue" data-parallax>
        <div className="fill fill-venue" aria-hidden="true">
          <Image src="/generated/ref-circles.png" alt="" width={406} height={1192} />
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
              src="/generated/house-gold.png"
              alt="Gold line sketch of Mankottil House among palms"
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
      <footer className="finale" id="finale" ref={footRef} data-parallax>
        <div className="fill fill-finale-tile" aria-hidden="true">
          <Image src="/generated/ref-tile.jpg" alt="" width={600} height={600} />
        </div>
        <div className="fill fill-finale-checker" aria-hidden="true">
          <Image src="/generated/ref-checker.png" alt="" width={768} height={1364} />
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

      <noscript>
        <style>{NOSCRIPT_CSS}</style>
      </noscript>
    </main>
  );
}
