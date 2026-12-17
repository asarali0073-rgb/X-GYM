"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import SiteNav from "./SiteNav";
import { ATH_URL, PLATE_URL } from "../lib/assets";

const PLANS = [
  {
    name: "Core",
    sub: "Gym floor access",
    copy: "Every zone, open early till late.",
    cta: "Choose Core",
    kind: "apricot",
    pos: "0 0",
  },
  {
    name: "Pro",
    sub: "Classes and gym",
    copy: "All classes plus the full gym floor.",
    cta: "Start Free Trial",
    kind: "ghost",
    pos: "100% 0",
  },
  {
    name: "Elite",
    sub: "Unlimited access",
    copy: "Coaching, recovery and every class, any time you like.",
    cta: "Start Free Trial",
    kind: "apricot",
    pos: "0 100%",
  },
];

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const easeIn = (x: number) => x * x * x;
const easeIO = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

/* reel time -> film time (seconds) */
const KEYS: [number, number][] = [
  [0, 0],
  [4.3, 3.62],
  [6.0, 3.95],
  [7.0, 4.3],
  [7.6, 4.45],
  [8.6, 5.96],
  [9.8, 6.12],
];

function filmTime(T: number) {
  if (T <= 0) return 0;
  for (let i = 1; i < KEYS.length; i++) {
    const [t0, f0] = KEYS[i - 1];
    const [t1, f1] = KEYS[i];
    if (T <= t1) return f0 + (f1 - f0) * ((T - t0) / (t1 - t0));
  }
  return KEYS[KEYS.length - 1][1];
}

export default function Experience() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const q = <T extends Element = HTMLElement>(sel: string) =>
      root.querySelector(sel) as T | null;

    const plate = q<HTMLDivElement>(".plate");
    const canvas = q<HTMLCanvasElement>("#film");
    const scene = q<HTMLDivElement>(".scene");
    const signA = q<HTMLDivElement>('[data-sign="a"]');
    const signB = q<HTMLDivElement>('[data-sign="b"]');
    const wall = q<HTMLDivElement>("[data-wall]");
    const zone = q<HTMLDivElement>("[data-zone]");
    const plans = q<HTMLDivElement>("[data-plans]");
    const cards = Array.from(root.querySelectorAll<HTMLElement>(".plan"));
    const hero = q<HTMLDivElement>(".hero");
    const s1 = q<HTMLDivElement>("[data-s1]");
    const s2 = q<HTMLDivElement>("[data-s2]");
    const arrows = q<HTMLDivElement>("[data-arrows]");
    const dots = q<HTMLDivElement>("[data-dots]");
    const dotEls = Array.from(root.querySelectorAll<HTMLElement>("[data-dot]"));

    if (!plate || !canvas || !scene || !signA || !signB || !wall) return;
    if (!zone || !plans || !hero || !s1 || !s2 || !arrows || !dots) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    /* ---------------------------------------------------------------- helpers */
    const show = (
      el: HTMLElement,
      op: number,
      transform?: string,
      blur = 0,
    ) => {
      const o = clamp(op);
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o > 0.01 ? "visible" : "hidden";
      el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(1)}px)` : "none";
      if (transform !== undefined) el.style.transform = transform;
    };

    /* ---------------------------------------------------------------- geometry */
    let S = 1;
    let VW = 1600;
    let VX0 = 0;
    let narrow = false;
    let tight = false;
    let wallW = 0;

    const fx = (x: number, w: number, pad = 24) =>
      Math.min(Math.max(x, VX0 + pad), VX0 + VW - w - pad);

    let lastT = -999;
    let uiAgain = false;

    function resize() {
      const W = document.documentElement.clientWidth;
      const H = document.documentElement.clientHeight;
      S = Math.max(W / 1600, H / 900);
      VW = W / S;
      VX0 = 800 - VW / 2;
      narrow = VW < 760;
      tight = VW < 560;

      scene!.style.transform = `translate(${-800 * S}px, ${-450 * S}px) scale(${S})`;
      const cw = 1600 * S;
      const ch = 900 * S;
      canvas!.style.width = `${cw}px`;
      canvas!.style.height = `${ch}px`;
      plate!.style.width = `${cw}px`;
      plate!.style.height = `${ch}px`;

      plans!.classList.toggle("tight", tight);
      wallW = wall!.offsetWidth;

      lastT = -999;
      uiAgain = true;
      dirty = true;
    }

    /* ---------------------------------------------------------------- signs */
    let turn = 0;

    const placeSign = (
      el: HTMLElement,
      qv: number,
      offY: number,
      basePx: number,
      fadeIn: number,
    ) => {
      const s = 1 / Math.max(0.06, 1 - qv);
      const x = 800 + turn * 900;
      const y = 455 + offY * s;
      const blur = Math.max(0, s - 2.6) * 1.6;
      const op = clamp(fadeIn) * (1 - lin(s, 5.5, 9));
      el.style.fontSize = `${basePx}px`;
      el.style.transform = `translate(${x}px, ${y}px) scale(${s}) translate(-50%, -50%)`;
      el.style.filter = blur > 0.05 ? `blur(${(blur / s).toFixed(2)}px)` : "none";
      el.style.opacity = op.toFixed(3);
      el.style.visibility = op > 0.01 ? "visible" : "hidden";
    };

    /* ---------------------------------------------------------------- ui beats */
    let slideManual: number | null = null;
    let slideMix = 0;

    function updateUI(T: number) {
      uiAgain = false;
      turn = easeIO(lin(T, 2.8, 4.3));

      placeSign(signA!, easeIn(lin(T, 0, 1.65)) * 0.93, -70, 34, 1);
      placeSign(
        signB!,
        mix(-1.4, 0.93, easeIn(lin(T, 1.5, 3.4))),
        -60,
        30,
        lin(T, 1.5, 1.9),
      );

      /* wall slogan */
      const wIn = easeOut(lin(T, 3.3, 4.2));
      const wOut = easeIn(lin(T, 6.0, 6.6));
      show(
        wall!,
        wIn * (1 - wOut) * 0.92,
        `translate(${fx(1040, wallW) - wOut * 420 + (1 - wIn) * 260}px, 175px) perspective(900px) rotateY(-10deg)`,
        (1 - wIn) * 6 + wOut * 8,
      );

      /* zone card */
      const zIn = easeOut(lin(T, 3.95, 4.3));
      const zOut = lin(T, 5.95, 6.3);
      const zOp = zIn * (1 - zOut);
      show(
        zone!,
        zOp,
        `translate(${fx(170, 330) - zOut * 160}px, ${narrow ? 390 : 330}px) perspective(1000px) rotateY(16deg) scale(${0.94 + 0.06 * zIn})`,
        (1 - zIn) * 10 + zOut * 12,
      );
      zone!.style.pointerEvents = zOp > 0.5 ? "auto" : "none";

      /* membership cards */
      const pOut = easeIn(lin(T, 7.35, 7.95));
      const pw = tight ? 500 : 692;
      const pfit = Math.min(1, (VW - 100) / pw);
      plans!.style.transform = `translate(${fx(250, pw * pfit, 20) - pOut * 40}px, ${250 + pOut * 60 + (1 - pfit) * 120}px) scale(${pfit * (1 - pOut * 0.45)})`;
      plans!.style.pointerEvents = T > 6.4 && T < 7.4 ? "auto" : "none";

      const t0s = [6.15, 6.35, 6.75];
      const scs = [0.78, 0.89, 1];
      cards.forEach((card, i) => {
        const t0 = t0s[i];
        const k = easeOut(lin(T, t0, t0 + 0.3));
        show(
          card,
          k * (1 - lin(T, 7.6, 7.95)),
          `perspective(1200px) rotateY(-16deg) translateY(${(1 - k) * 30}px) scale(${scs[i]})`,
          (1 - k) * 12,
        );
      });
      if ((T < 6.4 || T > 7.4) && cards[2]?.classList.contains("lift")) {
        cards[2].classList.remove("lift");
      }

      /* hero headline */
      const hOp = 1 - lin(T, 0.9, 1.5);
      show(hero!, hOp, undefined, (1 - hOp) * 6);

      /* overview */
      const oIn = easeOut(lin(T, 7.7, 8.1));
      const autoSlide = T > 9.05 ? 1 : 0;
      if (T < 8.8) slideManual = null;
      const goal = slideManual === null ? autoSlide : slideManual;
      slideMix += (goal - slideMix) * 0.14;
      const sm = clamp(slideMix);

      show(
        s1!,
        oIn * (1 - sm),
        `translateY(-50%) scale(${1.25 - 0.25 * oIn})`,
        (1 - oIn) * 14 + sm * 10,
      );
      show(s2!, oIn * sm, "translateY(-50%)", (1 - sm) * 10);

      const aOp = lin(T, 8.75, 9.0);
      arrows!.style.opacity = aOp.toFixed(3);
      arrows!.style.pointerEvents = aOp > 0.2 ? "auto" : "none";
      dots!.style.opacity = oIn.toFixed(3);
      dots!.style.pointerEvents = oIn > 0.2 ? "auto" : "none";
      dotEls[0]?.classList.toggle("on", sm < 0.5);
      dotEls[1]?.classList.toggle("on", sm >= 0.5);

      if (Math.abs(goal - slideMix) > 0.001) uiAgain = true;
    }

    /* ---------------------------------------------------------------- film */
    const frames: (Blob | undefined)[] = [];
    const bmps = new Map<number, ImageBitmap>();
    const pendingBmps = new Set<number>();
    let filmN = 0;
    let fps = 25;
    let curI0 = 0;
    let lastDrawKey = "";
    let revealed = false;
    let disposed = false;
    let dirty = true;

    const getBmp = (i: number, urgent = false) => {
      const hit = bmps.get(i);
      if (hit) return hit;
      if (pendingBmps.has(i) || !frames[i]) return undefined;
      if (!urgent && pendingBmps.size >= 6) return undefined;
      pendingBmps.add(i);
      createImageBitmap(frames[i] as Blob)
        .then((bm) => {
          pendingBmps.delete(i);
          if (disposed) {
            bm.close();
            return;
          }
          bmps.set(i, bm);
          if (Math.abs(i - curI0) <= 1) dirty = true;
          trim();
        })
        .catch(() => pendingBmps.delete(i));
      return undefined;
    };

    const trim = () => {
      if (bmps.size <= 36) return;
      const keys = Array.from(bmps.keys()).sort(
        (a, b) => Math.abs(b - curI0) - Math.abs(a - curI0),
      );
      for (const k of keys) {
        if (bmps.size <= 36) break;
        if (k === curI0 || k === curI0 + 1) continue;
        const bm = bmps.get(k);
        if (bm) bm.close();
        bmps.delete(k);
      }
    };

    const reveal = () => {
      if (revealed) return;
      revealed = true;
      canvas!.style.opacity = "1";
      const hidePlate = () => {
        plate!.style.display = "none";
      };
      canvas!.addEventListener("transitionend", hidePlate, { once: true });
      window.setTimeout(hidePlate, 800);
    };

    const drawFilm = (ft: number, force: boolean) => {
      if (!filmN) return false;
      const x = clamp(ft * fps, 0, filmN - 1);
      let i0 = Math.floor(x);
      let a = x - i0;
      if (i0 > filmN - 2) {
        i0 = Math.max(0, filmN - 2);
        a = 1;
      }
      const key = `${i0}|${a.toFixed(3)}`;
      if (!force && key === lastDrawKey) return true;

      const b0 = getBmp(i0, true);
      if (!b0) return false;
      const b1 = a > 0.001 ? getBmp(i0 + 1, true) : undefined;

      ctx!.clearRect(0, 0, 1280, 720);
      ctx!.drawImage(b0, 0, 0, 1280, 720);
      if (b1) {
        ctx!.globalAlpha = a;
        ctx!.drawImage(b1, 0, 0, 1280, 720);
        ctx!.globalAlpha = 1;
      }
      lastDrawKey = key;
      curI0 = i0;
      if (!revealed) reveal();
      return true;
    };

    let worker: Worker | null = null;
    const warned = new Set<string>();
    if (
      typeof Worker !== "undefined" &&
      "VideoDecoder" in window &&
      "OffscreenCanvas" in window
    ) {
      try {
        worker = new Worker("/film-worker.js");
        root.dataset.film = "decoding";
        worker.onmessage = (ev: MessageEvent) => {
          const d = ev.data;
          if (!d) return;
          if (d.error) {
            if (!warned.has(d.error)) {
              warned.add(d.error);
              console.warn("[film]", d.error);
            }
            return;
          }
          if (d.meta) {
            filmN = d.meta.n;
            fps = d.meta.fps || 25;
            dirty = true;
          }
          if (typeof d.i === "number") {
            frames[d.i] = d.blob;
            if (Math.abs(d.i - curI0) <= 1) dirty = true;
          }
          if (d.done) root.dataset.film = "ready";
        };
        worker.onerror = (e) => console.warn("[film worker]", e.message);
        worker.postMessage({ cmd: "start" });
      } catch (err) {
        console.warn("[film]", err);
      }
    }

    /* ---------------------------------------------------------------- scroll */
    let p = 0;
    let target = 0;
    let lastFt = -1;
    let raf = 0;

    const readScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      target = max > 0 ? clamp(window.scrollY / max) : 0;
    };

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = mq.matches;
    const onMq = () => {
      reduced = mq.matches;
      if (reduced) p = target;
      lastT = -999;
    };

    /* ---------------------------------------------------------------- interactions */
    const onZoneEnter = () => zone!.classList.add("open");
    const onZoneLeave = () => zone!.classList.remove("open");
    zone!.addEventListener("pointerenter", onZoneEnter);
    zone!.addEventListener("pointerleave", onZoneLeave);

    const elite = cards[2];
    const onEliteEnter = () => elite?.classList.add("lift");
    const onEliteLeave = () => elite?.classList.remove("lift");
    elite?.addEventListener("pointerenter", onEliteEnter);
    elite?.addEventListener("pointerleave", onEliteLeave);

    const prevBtn = q<HTMLButtonElement>("[data-prev]");
    const nextBtn = q<HTMLButtonElement>("[data-next]");
    const pickSlide = (n: number) => {
      slideManual = n;
      uiAgain = true;
    };
    const onPrev = () => pickSlide(0);
    const onNext = () => pickSlide(1);
    prevBtn?.addEventListener("click", onPrev);
    nextBtn?.addEventListener("click", onNext);
    dotEls.forEach((d, i) => d.addEventListener("click", () => pickSlide(i)));

    /* ---------------------------------------------------------------- loop */
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
      lastFrame = now;

      if (reduced) p = target;
      else p += (target - p) * (1 - Math.exp(-dt * 7));

      const T = p * 9.8;
      const ft = filmTime(T);

      if (filmN) {
        const i0 = Math.floor(clamp(ft * fps, 0, filmN - 1));
        const dir = ft >= lastFt ? 1 : -1;
        const lo = dir > 0 ? i0 - 2 : i0 - 6;
        const hi = dir > 0 ? i0 + 6 : i0 + 2;
        for (let i = Math.max(0, lo); i <= Math.min(filmN - 1, hi); i++) {
          getBmp(i);
        }
        if (drawFilm(ft, dirty)) dirty = false;
      }

      if (Math.abs(T - lastT) > 1e-4 || uiAgain) {
        updateUI(T);
        lastT = T;
      }
      lastFt = ft;
    };

    let lastFrame = performance.now();

    /* ---------------------------------------------------------------- boot */
    resize();
    readScroll();
    p = target;
    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", resize);
    mq.addEventListener?.("change", onMq);
    document.fonts?.ready.then(() => {
      if (!disposed) resize();
    });

    raf = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", readScroll);
      window.removeEventListener("resize", resize);
      mq.removeEventListener?.("change", onMq);
      zone.removeEventListener("pointerenter", onZoneEnter);
      zone.removeEventListener("pointerleave", onZoneLeave);
      elite?.removeEventListener("pointerenter", onEliteEnter);
      elite?.removeEventListener("pointerleave", onEliteLeave);
      prevBtn?.removeEventListener("click", onPrev);
      nextBtn?.removeEventListener("click", onNext);
      worker?.terminate();
      bmps.forEach((b) => b.close());
      bmps.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={rootRef}>
      <div className="stage">
        <div
          className="plate"
          style={{ backgroundImage: `url("${PLATE_URL}"), radial-gradient(circle at 50% 50%, #774424, #311508 35%, #150b04 75%)` }}
        />
        <canvas id="film" width={1280} height={720} />
        <div className="vignette" />

        <div className="scene">
          <div className="sign" data-sign="a">
            X GYM<small>Performance</small>
          </div>
          <div className="sign" data-sign="b">
            Earn
            <br />
            every rep.
          </div>

          <div className="wall" data-wall>
            Every
            <br />
            rep.
          </div>

          <div className="zone glass" data-zone>
            <h3>
              Strength
              <br />
              Zone
            </h3>
            <p>Racks, platforms and certified coaches on the floor every hour.</p>
            <div className="more">
              <div>
                <span>Start a program</span>
              </div>
            </div>
            <div className="zonebtns">
              <Link className="pill apricot" href="/zones">
                Explore
              </Link>
              <Link className="pill ghost coach" href="/coaches">
                Book a Coach
              </Link>
            </div>
          </div>

          <div
            className="plans"
            data-plans
            style={{ "--ath": `url("${ATH_URL}")` } as CSSProperties}
          >
            {PLANS.map((plan, i) => (
              <article className="plan glass" data-plan={i} key={plan.name}>
                <div className="ph" style={{ backgroundPosition: plan.pos }} />
                <h4>{plan.name}</h4>
                <div className="sub">{plan.sub}</div>
                <p>{plan.copy}</p>
                <Link className={`pill ${plan.kind}`} href="/membership">
                  {plan.cta}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </div>

      <SiteNav />

      <section className="hero" aria-label="X GYM">
        <h1>
          Stronger
          <br />
          starts
          <br />
          here.
        </h1>
      </section>

      <div className="over">
        <div className="slide s1" data-s1>
          <h2>
            Outwork
            <br />
            yesterday.
          </h2>
          <Link className="outline" href="/visit">
            Start your free trial
          </Link>
        </div>

        <div className="slide s2" data-s2>
          <p className="lead">
            See every zone before
            <br />
            your very first visit.
          </p>
          <div className="tour">Book a free tour</div>
          <Link className="pill apricot big" href="/visit">
            Start Free Trial
          </Link>
        </div>
      </div>

      <div className="arrows" data-arrows>
        <button
          className="arrow"
          data-prev
          type="button"
          aria-label="Previous slide"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 5 8 12l7 7" />
          </svg>
        </button>
        <button
          className="arrow"
          data-next
          type="button"
          aria-label="Next slide"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="dots" data-dots aria-hidden="true">
        <button type="button" data-dot="0" aria-label="Slide 1" tabIndex={-1}>
          <i />
        </button>
        <button type="button" data-dot="1" aria-label="Slide 2" tabIndex={-1}>
          <i />
        </button>
      </div>

      <button
        className="dot"
        type="button"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      />

      <div className="track" aria-hidden="true" />
    </div>
  );
}
