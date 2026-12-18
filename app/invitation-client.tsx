"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { event } from "./config";
import type { DateStrings } from "./dates";

const LOTTIE_SRC =
  "https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie_light.min.js";

type LottieAnim = { play: () => void; pause: () => void };

export default function InvitationClient({ dateStrings }: { dateStrings: DateStrings }) {
  const lineRef = useRef<SVGSVGElement>(null);
  const p1Ref = useRef<SVGPathElement>(null);
  const p2Ref = useRef<SVGPathElement>(null);
  const dot1Ref = useRef<SVGCircleElement>(null);
  const dot2Ref = useRef<SVGCircleElement>(null);
  const houseRef = useRef<HTMLElement>(null);
  const enclRef = useRef<HTMLDivElement>(null);
  const goRef = useRef<HTMLAnchorElement>(null);
  const famRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLHeadingElement>(null);

  // Scroll engine: the navy line draws itself down the page, the red dot
  // rides its tip, reaching the venue arch flips the page to night, and a
  // saffron segment continues straight to the Maps button and pulses it.
  useEffect(() => {
    const els = {
      line: lineRef.current,
      p: p1Ref.current,
      p2: p2Ref.current,
      dot: dot1Ref.current,
      dot2: dot2Ref.current,
      hs: houseRef.current,
      encl: enclRef.current,
      go: goRef.current,
    };
    if (!els.line || !els.p || !els.p2 || !els.dot || !els.dot2 || !els.hs || !els.encl || !els.go)
      return;
    const { line, p, p2, dot, dot2, hs, encl, go } = els as {
      [K in keyof typeof els]: NonNullable<(typeof els)[K]>;
    };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let len = 0;
    let len2 = 0;
    let end1 = 1;
    let eb = 0;
    let bt = 1;
    let hit = false;

    const pageY = (el: Element) => el.getBoundingClientRect().top + window.scrollY;

    function build() {
      const W = window.innerWidth;
      const H = document.documentElement.scrollHeight;
      line.setAttribute("viewBox", `0 0 ${W} ${H}`);
      line.style.height = `${H}px`;
      end1 = pageY(encl);
      eb = end1 + encl.offsetHeight;
      bt = pageY(go) - 8;
      const n = Math.max(4, Math.round(end1 / 480));
      const seg = end1 / n;
      let d = `M ${W * 0.955} 0`;
      let x = W * 0.955;
      let y = 0;
      for (let i = 1; i <= n; i++) {
        const nx = i === n ? W / 2 : i % 2 ? W * 0.91 : W * 0.955;
        const ny = i * seg;
        d += ` C ${x} ${y + seg * 0.6}, ${nx} ${ny - seg * 0.6}, ${nx} ${ny}`;
        x = nx;
        y = ny;
      }
      p.setAttribute("d", d);
      len = p.getTotalLength();
      p.style.strokeDasharray = `${len}`;
      p2.setAttribute("d", `M ${W / 2} ${eb} L ${W / 2} ${bt}`);
      len2 = p2.getTotalLength();
      p2.style.strokeDasharray = `${len2}`;
      update();
    }

    function update() {
      if (!still && window.scrollY < 1200) hs.style.setProperty("--s", String(window.scrollY));
      const prog = still
        ? 1
        : Math.min(1, Math.max(0, (window.scrollY + window.innerHeight * 0.6) / end1));
      const L = len * prog;
      p.style.strokeDashoffset = `${len - L}`;
      const pt = p.getPointAtLength(L);
      dot.setAttribute("cx", `${pt.x}`);
      dot.setAttribute("cy", `${pt.y}`);
      const nowHit = !still && prog >= 0.995;
      if (nowHit !== hit) {
        hit = nowHit;
        document.body.classList.toggle("night", hit);
        dot.style.opacity = hit ? "0" : "0.75";
        if (hit) {
          encl.classList.remove("hit");
          void encl.offsetWidth;
          encl.classList.add("hit");
        }
      }
      const q = still
        ? 1
        : Math.min(1, Math.max(0, (window.scrollY + window.innerHeight * 0.78 - eb) / (bt - eb)));
      const L2 = len2 * q;
      p2.style.strokeDashoffset = `${len2 - L2}`;
      const pt2 = p2.getPointAtLength(L2);
      dot2.setAttribute("cx", `${pt2.x}`);
      dot2.setAttribute("cy", `${pt2.y}`);
      dot2.style.opacity = q > 0 && q < 0.995 ? "1" : "0";
      p2.style.opacity = q > 0 ? "0.9" : "0";
      go.classList.toggle("on", q > 0.97);
    }

    build();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", build);
    window.addEventListener("load", build);
    if (document.fonts) document.fonts.ready.then(() => build()).catch(() => {});
    // rebuild when late images/fonts change the page height
    const ro = new ResizeObserver(() => build());
    ro.observe(document.documentElement);

    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.2 },
    );
    document.querySelectorAll(".r").forEach((el) => io.observe(el));

    let k = 0;
    let timer: number | undefined;
    if (!still && event.cycles.length > 1) {
      timer = window.setInterval(() => {
        const w = titleRef.current;
        const we = subRef.current;
        if (!w || !we) return;
        w.classList.add("out");
        we.classList.add("out");
        window.setTimeout(() => {
          k = (k + 1) % event.cycles.length;
          w.textContent = event.cycles[k].ml;
          we.textContent = event.cycles[k].en;
          w.classList.remove("out");
          we.classList.remove("out");
        }, 270);
      }, 3000);
    }

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", build);
      window.removeEventListener("load", build);
      ro.disconnect();
      io.disconnect();
      if (timer) window.clearInterval(timer);
      document.body.classList.remove("night");
    };
  }, []);

  // Family mascot: the Lottie from the artifact, played when the footer is
  // in view. Falls back to a static sketch if the script or JSON can't load.
  useEffect(() => {
    const famEl = famRef.current;
    const foot = footRef.current;
    if (!famEl || !foot) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let fam: LottieAnim | null = null;
    let io: IntersectionObserver | null = null;
    let cancelled = false;

    fetch("/generated/family-mascot.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("mascot fetch failed"))))
      .then((data) => {
        if (cancelled) return;
        const lottie = (window as { lottie?: { loadAnimation: (o: object) => LottieAnim } })
          .lottie;
        if (!lottie) return;
        fam = lottie.loadAnimation({
          container: famEl,
          renderer: "svg",
          loop: true,
          autoplay: false,
          animationData: data,
        });
        io = new IntersectionObserver(
          (es) =>
            es.forEach((e) => {
              if (!fam) return;
              if (e.isIntersecting && !still) fam.play();
              else fam.pause();
            }),
          { threshold: 0.2 },
        );
        io.observe(foot);
      })
      .catch(() => famEl.classList.add("failed"));

    const script = document.createElement("script");
    script.src = LOTTIE_SRC;
    script.async = true;
    script.onerror = () => famEl.classList.add("failed");
    document.body.appendChild(script);

    return () => {
      cancelled = true;
      io?.disconnect();
      fam?.pause();
      script.remove();
    };
  }, []);

  return (
    <>
      {/* the line that leads you home */}
      <svg ref={lineRef} className="line" aria-hidden="true">
        <path ref={p1Ref} />
        <path ref={p2Ref} className="ln-gold" />
        <circle ref={dot1Ref} r="6" />
        <circle ref={dot2Ref} className="ln-dot-gold" r="6" />
      </svg>

      {/* hand-drawn wobble for the sun and the checked frame */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <filter id="rough">
          <feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" result="t" />
          <feDisplacementMap in="SourceGraphic" in2="t" scale="6" />
        </filter>
      </svg>

      <main>
        <section className="hero">
          <figure ref={houseRef} className="house">
            <div className="sun" aria-hidden="true" />
            <Image
              src="/generated/mankottil-house.webp"
              alt="Sketch of Mankottil House"
              width={900}
              height={1102}
              priority
              className="house-img"
            />
          </figure>
          <p className="hand">ദൈവാനുഗ്രഹത്താൽ</p>
          <h1 ref={titleRef} className="cyc ml">
            {event.cycles[0].ml}
          </h1>
          <h2 ref={subRef} className="cyc">
            {event.cycles[0].en}
          </h2>
          <p className="ml r">
            {event.inviteMl[0]}
            <br />
            {event.inviteMl[1]}
          </p>
          <p className="r">
            {event.inviteEn[0]}
            <br />
            {event.inviteEn[1]}
          </p>
        </section>

        <section className="when">
          <svg className="deco sq" viewBox="0 0 200 120" aria-hidden="true">
            <path d="M10 95C40 5 70 115 100 55S160 20 190 75" />
          </svg>
          <div className="checks r">
            <i className="tape" aria-hidden="true" />
            <div className="card">
              <p className="small">
                {dateStrings.weekdayMl} · {dateStrings.weekdayEn}
              </p>
              <p className="day">{dateStrings.dayEn}</p>
              <p className="mon">{dateStrings.monthYearEn}</p>
              <p className="ml">
                {dateStrings.monthMl} {dateStrings.dayMl}
                <br />
                {dateStrings.timeMl}
              </p>
              <p>{dateStrings.timeEn}</p>
            </div>
          </div>
          <div className="tiles r" aria-hidden="true">
            <Image src="/generated/tile-emerald.jpg" alt="" width={480} height={480} />
            <Image src="/generated/tile-plum.jpg" alt="" width={480} height={480} />
            <Image src="/generated/tile-emerald.jpg" alt="" width={480} height={480} />
          </div>
        </section>

        <section className="venue">
          <div ref={enclRef} className="encl">
            <p className="hand r">സ്വാഗതം · Welcome</p>
            <h3 className="r">{event.house}</h3>
            <p className="ml big r">{event.houseMl}</p>
            <p className="r">
              {event.place}
              <br />
              {event.district}
            </p>
            <p className="small r">Join us for prayer, blessing and dinner.</p>
          </div>
        </section>

        <section className="end">
          <footer ref={footRef} className="foot">
            <div className="strip" aria-hidden="true" />
            <div className="panel">
              <div className="rings c" aria-hidden="true" />
              <div className="r fin">
                <a
                  ref={goRef}
                  className="btn"
                  href={event.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
                  </svg>
                  Open in Google Maps
                </a>
                <p className="hand light" style={{ margin: "1.1em 0 .1em" }}>
                  വഴി കാണാം
                </p>
                <p className="small light" style={{ marginTop: 0 }}>
                  Follow the line to our door.
                </p>
                <svg className="sqf" viewBox="0 0 240 40" aria-hidden="true">
                  <path d="M5 25C30 0 45 40 70 20S110 5 130 22S170 38 190 18S225 8 235 20" />
                </svg>
                <div className="mascots" aria-hidden="true">
                  <div ref={famRef} id="fam" />
                  <svg className="fam-fallback" viewBox="0 0 220 90">
                    <circle cx="40" cy="26" r="9" />
                    <path d="M40 36v22M40 40l-11 12M40 40l11 12M40 58l-9 16M40 58l9 16" />
                    <circle cx="76" cy="30" r="7" />
                    <path d="M76 38v18M76 42l-9 10M76 42l9 10M76 56l-7 14M76 56l7 14" />
                    <circle cx="110" cy="42" r="5" />
                    <path d="M110 48v13M110 51l-7 8M110 51l7 8M110 61l-5 12M110 61l5 12" />
                    <path d="M24 24l16-14 16 14M132 66h64V38l-32-22-32 22z" />
                  </svg>
                </div>
                <p className="ml sign">{event.hostsMl}</p>
                <p className="small light">With love, {event.hosts}</p>
              </div>
            </div>
          </footer>
        </section>
      </main>
    </>
  );
}
