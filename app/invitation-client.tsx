"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import { event } from "./config";
import type { DateStrings } from "./dates";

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

function ArrowIcon() {
  return (
    <svg
      className="btn-arrow"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 17 17 7M9 7h8v8" />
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

function DirectionsButton() {
  return (
    <a
      className="btn btn-primary"
      href={event.mapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Get directions to ${event.house} on Google Maps (opens in a new tab)`}
    >
      <PinIcon />
      <span>Get directions</span>
      <ArrowIcon />
    </a>
  );
}

type LottieAnim = {
  play: () => void;
  pause: () => void;
  goToAndStop: (value: number, isFrame?: boolean) => void;
};
type LottieGlobal = { lottie?: { loadAnimation: (o: object) => LottieAnim } };

// Grade the family Lottie's palette into the Evening Card: rose → amber, slate → cream.
const MASCOT_GRADE: Record<string, number[]> = {
  "0.8706,0.3491,0.4": [0.9098, 0.6392, 0.2392],
  "0.18,0.2,0.22": [0.9529, 0.9176, 0.8745],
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

export default function InvitationClient({ dateStrings: d }: { dateStrings: DateStrings }) {
  const pageRef = useRef<HTMLElement>(null);
  const famRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLElement>(null);

  const openInvite = () => {
    document.getElementById("invite")?.scrollIntoView({ block: "start" });
  };

  // Scroll progress drives the top rule, and every [data-parallax] artwork
  // drifts against the scroll. Reduced-motion visitors get the rule only.
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const arts = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    let raf = 0;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      page.style.setProperty("--prog", Math.min(1, Math.max(0, window.scrollY / max)).toFixed(4));
      if (reduce) return;
      for (const el of arts) {
        const host = el.parentElement ?? el;
        const r = host.getBoundingClientRect();
        const c = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.setProperty("--par", Math.max(-1.2, Math.min(1.2, c)).toFixed(3));
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Sections rise into view as they are scrolled to.
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
  // in the graded Lottie, failure leaves the static sketch in place.
  useEffect(() => {
    const famEl = famRef.current;
    const foot = footRef.current;
    if (!famEl || !foot) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let fam: LottieAnim | null = null;
    let io: IntersectionObserver | null = null;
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
        .then((data) => {
          if (cancelled) return;
          gradeMascot(data);
          famEl.replaceChildren();
          fam = lottie.loadAnimation({
            container: famEl,
            renderer: "svg",
            loop: true,
            autoplay: false,
            animationData: data,
          });
          famEl.classList.add("ready");
          if (still) {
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
            { threshold: 0.2 },
          );
          io.observe(foot);
        })
        .catch(() => famEl.classList.add("failed"));
    };

    if ((window as unknown as LottieGlobal).lottie) {
      boot();
    } else {
      script = document.createElement("script");
      script.src = "/vendor/lottie_light.min.js";
      script.async = true;
      script.onload = boot;
      script.onerror = () => famEl.classList.add("failed");
      document.body.appendChild(script);
    }

    return () => {
      cancelled = true;
      io?.disconnect();
      fam?.pause();
      script?.remove();
    };
  }, []);

  return (
    <main className="page" ref={pageRef}>
      <a className="skip" href="#invite">
        Skip to the invitation
      </a>
      <div className="progress" aria-hidden="true" />

      {/* ── first screen: the clipped schedule card, directions as the loudest element ── */}
      <header className="hero" id="top">
        <div className="hero-bg" aria-hidden="true">
          <Image className="hero-squiggle" src="/generated/ref-squiggle.png" alt="" width={736} height={1104} priority />
        </div>

        <div className="wrap hero-wrap">
          <div className="topbar">
            <p className="eyebrow">
              <span className="dot" aria-hidden="true" />
              Ernakulam · Kerala
            </p>
            <p className="tag">26 Dec 2026</p>
          </div>

          <div className="hero-grid">
            <div className="hero-copy">
              <p className="kicker" style={item(0)}>
                <span className="kicker-mark" aria-hidden="true" />
                Housewarming
              </p>

              <h1 className="hero-title" style={item(1)}>
                Five o&rsquo;clock, <span>Mankottil House</span>
              </h1>

              <section className="card schedule" aria-label="Evening schedule" style={item(2)}>
                <p className="schedule-date">
                  <span>{d.weekdayEn}, {d.dayEn} {d.monthYearEn}</span>
                </p>
                <ul>
                  <li>
                    <span className="s-k">Evening opens</span> <span className="s-v">5:00 PM</span>
                  </li>
                  <li>
                    <span className="s-k">Dinner served from</span> <span className="s-v">5:30 PM</span>
                  </li>
                  <li>
                    <span className="s-k">Venue</span>{" "}
                    <span className="s-v">{event.house}, Mutholapuram</span>
                  </li>
                </ul>
                <p className="schedule-pin">
                  <PinIcon />
                  Pin saved for Mutholapuram
                </p>
              </section>

              <div className="hero-cta" style={item(3)}>
                <DirectionsButton />
                <button type="button" className="cue" onClick={openInvite}>
                  <span>Scroll for the long version</span>
                  <ChevronIcon />
                </button>
                {/* Lets the cue work before React hydrates: scrolls to the invitation. */}
                <script
                  dangerouslySetInnerHTML={{
                    __html:
                      "(function(){var b=document.querySelector('button.cue');if(!b)return;b.addEventListener('click',function(){var o=document.getElementById('invite');if(o)o.scrollIntoView();},{once:true});})();",
                  }}
                />
              </div>

              <p className="lede" style={item(4)}>
                Arrival, dinner time and the route are all in the first glance. Scroll for the long
                version: how to get there, what to expect, and the evening in Malayalam.
              </p>
            </div>

            <figure className="card hero-art" style={item(2)}>
              <div className="hero-art-img" data-parallax>
                <Image
                  src="/generated/house-gold.png"
                  alt="Gold line sketch of Mankottil House among palms"
                  width={1100}
                  height={1335}
                  priority
                  sizes="(min-width: 900px) 46vw, 100vw"
                />
              </div>
              <figcaption>
                <span>Mankottil House</span>
                <span>Mutholapuram · Elanji</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </header>

      {/* ── 01 the invitation ── */}
      <section className="section" id="invite">
        <div className="wrap">
          <div className="invite-grid">
            <div className="sec-head reveal">
              <p className="kicker">
                <span className="kicker-mark" aria-hidden="true" />
                01 · The Invitation
              </p>
              <h2 className="sec-title">
                {event.inviteEn[0]} <span>{event.inviteEn[1]}</span>
              </h2>
            </div>

            <div className="invite-body">
              <div className="card ml-card reveal" style={item(1)}>
                <Image
                  className="ml-tile"
                  src="/generated/ref-tile.jpg"
                  alt=""
                  width={600}
                  height={600}
                  sizes="64px"
                />
                <div>
                  <p className="ml-label">In Malayalam</p>
                  <p className="desc-ml" lang="ml">
                    {event.descriptionMl}
                  </p>
                </div>
              </div>

              <dl className="facts">
                <div className="card fact reveal" style={item(2)}>
                  <dt>Date</dt>
                  <dd>
                    {d.weekdayEn}, {d.dayEn} {d.monthYearEn}
                  </dd>
                </div>
                <div className="card fact reveal" style={item(3)}>
                  <dt>Time</dt>
                  <dd>
                    {event.timeLabelEn}
                    <span>{event.dinnerEn}</span>
                  </dd>
                </div>
                <div className="card fact reveal" style={item(4)}>
                  <dt>Venue</dt>
                  <dd>
                    {event.house}
                    <span>
                      {event.place}, {event.district}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ── 02 the evening: 5:00 and 5:30, with the dinner table ── */}
      <section className="section" id="evening">
        <div className="fill fill-circles" aria-hidden="true" data-parallax>
          <Image src="/generated/ref-circles.png" alt="" width={406} height={1192} />
        </div>
        <div className="wrap">
          <div className="sec-head reveal">
            <p className="kicker">
              <span className="kicker-mark" aria-hidden="true" />
              02 · The Evening
            </p>
            <h2 className="sec-title">
              From <span>five o&rsquo;clock</span>
            </h2>
            <p className="sec-lead">
              The house opens at five and dinner is served from half past. Arrive when you can —
              the table stays laid through the evening.
            </p>
          </div>

          <div className="evening-grid">
            <ol className="timeline">
              <li className="card reveal" style={item(1)}>
                <span className="t-time">
                  5:00 <small>PM</small>
                </span>
                <div>
                  <p className="t-title">Evening opens</p>
                  <p className="t-desc">Arrival and greetings at the house.</p>
                </div>
              </li>
              <li className="card reveal" style={item(2)}>
                <span className="t-time">
                  5:30 <small>PM</small>
                </span>
                <div>
                  <p className="t-title">Hearty dinner is served</p>
                  <p className="t-desc">A full Kerala dinner on the table.</p>
                </div>
              </li>
            </ol>

            <figure className="card art-card reveal" style={item(3)}>
              <div className="art-par" data-parallax>
                <Image
                  src="/generated/dinner-table-gold.png"
                  alt="Gold line drawing of a dinner table set with candles, glasses, grapes and plates"
                  width={1110}
                  height={832}
                  sizes="(min-width: 900px) 580px, 92vw"
                />
              </div>
            </figure>
          </div>
        </div>
      </section>

      {/* ── 03 the venue: the house sketch, address and route ── */}
      <section className="section" id="venue">
        <div className="fill fill-squiggle" aria-hidden="true" data-parallax>
          <Image src="/generated/ref-squiggle.png" alt="" width={736} height={1104} />
        </div>
        <div className="wrap">
          <div className="sec-head reveal">
            <p className="kicker">
              <span className="kicker-mark" aria-hidden="true" />
              03 · The Venue
            </p>
            <h2 className="sec-title">
              Find your <span>way home</span>
            </h2>
          </div>

          <div className="venue-grid">
            <figure className="card art-card venue-art reveal" style={item(1)}>
              <div className="art-par" data-parallax>
                <Image
                  src="/generated/house-sketch-gold.png"
                  alt="Gold line sketch of Mankottil House with a palm tree"
                  width={1110}
                  height={832}
                  sizes="(min-width: 900px) 580px, 92vw"
                />
              </div>
            </figure>

            <div className="card venue-info reveal" style={item(2)}>
              <p className="kicker">
                <span className="kicker-mark" aria-hidden="true" />
                The address
              </p>
              <address className="addr">
                <p className="addr-house">{event.house}</p>
                <p>
                  {event.place}
                  <br />
                  {event.district}
                </p>
              </address>
              <ul className="route-steps">
                <li>
                  <span>01</span> Tap Get directions — Google Maps opens with the route.
                </li>
                <li>
                  <span>02</span> The pin is saved for Mutholapuram, Elanji.
                </li>
              </ul>
              <DirectionsButton />
            </div>
          </div>
        </div>
      </section>

      {/* ── finale: the family animation and the hosts ── */}
      <footer className="finale" id="finale" ref={footRef}>
        <div className="checker-hem" aria-hidden="true">
          <Image src="/generated/ref-checker.png" alt="" width={768} height={1364} />
        </div>
        <div className="wrap finale-inner">
          <div className="finale-rule reveal" aria-hidden="true" />
          <p className="kicker reveal" style={item(1)}>
            <span className="kicker-mark" aria-hidden="true" />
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
        <style>{`.reveal{opacity:1!important;transform:none!important}`}</style>
      </noscript>
    </main>
  );
}
