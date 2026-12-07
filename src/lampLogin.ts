/* eslint-disable @typescript-eslint/no-explicit-any */

export interface LampTonePalette {
  id: "amber" | "peach" | "rose";
  label: string;
  swatch: string;
  core: string;
  ridgeCenter: string;
  ridgeEdge: string;
  valleyCenter: string;
  valleyEdge: string;
  rimTop: string;
  rimBottom: string;
  bulb: string;
  brassSpec: string;
}

const LAMP_TONES: Record<"amber" | "peach" | "rose", LampTonePalette> = {
  amber: {
    id: "amber",
    label: "Golden Amber",
    swatch: "#f3b15e",
    core: "#fff7e4",
    ridgeCenter: "#ffe6b8",
    ridgeEdge: "#d49147",
    valleyCenter: "#e4ad63",
    valleyEdge: "#8a5221",
    rimTop: "#ffe9c4",
    rimBottom: "#fff1d2",
    bulb: "#fffaf0",
    brassSpec: "#f7c87e",
  },
  peach: {
    id: "peach",
    label: "Sunset Peach",
    swatch: "#f08e67",
    core: "#fff0e6",
    ridgeCenter: "#ffd4bd",
    ridgeEdge: "#c96e4b",
    valleyCenter: "#dc8c68",
    valleyEdge: "#7c3923",
    rimTop: "#ffdcc9",
    rimBottom: "#ffe5d6",
    bulb: "#fff6f0",
    brassSpec: "#f5a582",
  },
  rose: {
    id: "rose",
    label: "Rose Glow",
    swatch: "#ed7b86",
    core: "#ffedf0",
    ridgeCenter: "#ffc9d0",
    ridgeEdge: "#bf5866",
    valleyCenter: "#d87d89",
    valleyEdge: "#742b38",
    rimTop: "#ffd4da",
    rimBottom: "#ffe0e4",
    bulb: "#fff4f6",
    brassSpec: "#f296a0",
  },
};

const DUST_MOTES = [
  { left: "34%", top: "40%", size: 2.5, dur: "5.2s", delay: "0s" },
  { left: "48%", top: "54%", size: 2, dur: "6.4s", delay: "1.1s" },
  { left: "61%", top: "44%", size: 3, dur: "5.8s", delay: "2.3s" },
  { left: "42%", top: "68%", size: 2, dur: "7.1s", delay: "0.6s" },
  { left: "56%", top: "62%", size: 2.5, dur: "6.0s", delay: "3.1s" },
  { left: "29%", top: "58%", size: 2, dur: "6.8s", delay: "1.8s" },
  { left: "67%", top: "56%", size: 2, dur: "5.5s", delay: "2.7s" },
  { left: "51%", top: "46%", size: 1.8, dur: "4.9s", delay: "0.9s" },
];

function playPullChainClick(turningOn: boolean) {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const triggerTick = (offset: number, freq: number, gainPeak: number, dur: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.35, now + offset + dur);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.linearRampToValueAtTime(gainPeak, now + offset + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.01);
    };

    // Crisp dual mechanical switch click
    triggerTick(0, turningOn ? 1480 : 1120, 0.08, 0.028);
    triggerTick(0.032, turningOn ? 2150 : 780, 0.055, 0.024);

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 220);
  } catch {
    // Ignore audio restrictions silently
  }
}

function mixHex(hexA: string, hexB: string, t: number): string {
  const c = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const rr = Math.round(ar + (br - ar) * c);
  const rg = Math.round(ag + (bg - ag) * c);
  const rb = Math.round(ab + (bb - ab) * c);
  return `rgb(${rr}, ${rg}, ${rb})`;
}

interface PleatData {
  key: number;
  points: string;
  centerDist: number;
  isRidge: boolean;
}

const PLEAT_COUNT = 18;
const SHADE_PLEATS: PleatData[] = Array.from({ length: PLEAT_COUNT }, (_, i) => {
  const t0 = i / PLEAT_COUNT;
  const t1 = (i + 1) / PLEAT_COUNT;
  const tm = (t0 + t1) / 2;

  // Map linearly in angle across the front half of the tapered cylinder for realistic perspective
  const a0 = -Math.PI / 2 + t0 * Math.PI;
  const a1 = -Math.PI / 2 + t1 * Math.PI;
  const s0 = Math.sin(a0);
  const s1 = Math.sin(a1);

  const cx = 160;
  const topY = 56;
  const botY = 158;
  const topRx = 54;
  const botRx = 89;

  // Gentle vertical curve following elliptical rims
  const topCurve0 = Math.cos(a0) * 6;
  const topCurve1 = Math.cos(a1) * 6;
  const botCurve0 = Math.cos(a0) * 10;
  const botCurve1 = Math.cos(a1) * 10;

  const xTop0 = cx + s0 * topRx;
  const xTop1 = cx + s1 * topRx;
  const xBot0 = cx + s0 * botRx;
  const xBot1 = cx + s1 * botRx;

  const yTop0 = topY + topCurve0;
  const yTop1 = topY + topCurve1;
  const yBot0 = botY + botCurve0;
  const yBot1 = botY + botCurve1;

  const centerDist = Math.abs(tm - 0.5) * 2; // 0 at center, 1 at edges
  return {
    key: i,
    points: `${xTop0.toFixed(1)},${yTop0.toFixed(1)} ${xTop1.toFixed(1)},${yTop1.toFixed(1)} ${xBot1.toFixed(1)},${yBot1.toFixed(1)} ${xBot0.toFixed(1)},${yBot0.toFixed(1)}`,
    centerDist,
    isRidge: i % 2 === 0,
  };
});

export interface LampLoginProps {
  mode: "shareholder" | "admin";
  onModeChange: (next: "shareholder" | "admin") => void;
  userId: string;
  onUserIdChange: (val: string) => void;
  password: string;
  onPasswordChange: (val: string) => void;
  showPassword: boolean;
  onTogglePassword: () => void;
  error: string;
  loading: boolean;
  onSubmit: (ev: any) => void;
  onBack?: () => void;
  onOpenRegister: () => void;
  registerModal?: any;
}

export interface LampLoginIcons {
  BackIcon: any;
  ShieldIcon: any;
  UsersIcon: any;
  UserIcon: any;
  LockIcon: any;
  EyeIcon: any;
  EyeOffIcon: any;
  UserPlusIcon: any;
}

export function createLampLoginComponent(React: any, icons: LampLoginIcons) {
  const h = React.createElement;

  return function LampLoginView(props: LampLoginProps) {
    const [isLit, setIsLit] = React.useState(false);
    const [toneId, setToneId] = React.useState<"amber" | "peach" | "rose">(
      props.mode === "admin" ? "rose" : "amber"
    );
    const [pullOffset, setPullOffset] = React.useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = React.useState(false);
    const dragRef = React.useRef({
      active: false,
      startX: 0,
      startY: 0,
      maxPullY: 0,
      moved: false,
      toggledDuringDrag: false,
    });
    const springRafRef = React.useRef<number | null>(null);
    const uidInputRef = React.useRef<HTMLInputElement | null>(null);

    // Sync lamp tone subtly when switching Shareholder / Admin mode
    React.useEffect(() => {
      setToneId(props.mode === "admin" ? "rose" : "amber");
    }, [props.mode]);

    // Cleanup spring animation on unmount
    React.useEffect(() => {
      return () => {
        if (springRafRef.current !== null) {
          cancelAnimationFrame(springRafRef.current);
        }
      };
    }, []);

    const animateSpringBack = React.useCallback((fromX: number, fromY: number) => {
      if (springRafRef.current !== null) {
        cancelAnimationFrame(springRafRef.current);
      }
      let x = fromX;
      let y = fromY;
      let vx = 0;
      let vy = 0;
      const stiffness = 0.24;
      const damping = 0.72;

      const step = () => {
        const ax = -x * stiffness;
        const ay = -y * stiffness;
        vx = (vx + ax) * damping;
        vy = (vy + ay) * damping;
        x += vx;
        y += vy;

        if (Math.abs(x) < 0.15 && Math.abs(y) < 0.15 && Math.abs(vx) < 0.15 && Math.abs(vy) < 0.15) {
          setPullOffset({ x: 0, y: 0 });
          springRafRef.current = null;
          return;
        }
        setPullOffset({ x, y });
        springRafRef.current = requestAnimationFrame(step);
      };

      springRafRef.current = requestAnimationFrame(step);
    }, []);

    const toggleLamp = React.useCallback(
      (withTug = false) => {
        setIsLit((prev: boolean) => {
          const next = !prev;
          playPullChainClick(next);
          if (next) {
            window.setTimeout(() => {
              uidInputRef.current?.focus({ preventScroll: true });
            }, 460);
          }
          return next;
        });
        if (withTug) {
          setPullOffset({ x: 2.5, y: 24 });
          window.setTimeout(() => animateSpringBack(2.5, 24), 95);
        }
      },
      [animateSpringBack]
    );

    const handleCordPointerDown = React.useCallback(
      (ev: any) => {
        ev.preventDefault();
        if (springRafRef.current !== null) {
          cancelAnimationFrame(springRafRef.current);
          springRafRef.current = null;
        }
        dragRef.current = {
          active: true,
          startX: ev.clientX,
          startY: ev.clientY,
          maxPullY: 0,
          moved: false,
          toggledDuringDrag: false,
        };
        setIsDragging(true);

        const onMove = (moveEv: PointerEvent) => {
          if (!dragRef.current.active) return;
          const dx = moveEv.clientX - dragRef.current.startX;
          const dy = moveEv.clientY - dragRef.current.startY;
          if (Math.hypot(dx, dy) > 6) {
            dragRef.current.moved = true;
          }
          // Soft elastic pull downward
          const clampedY = dy > 0 ? Math.min(54, dy * 0.72) : Math.max(-6, dy * 0.25);
          const clampedX = Math.max(-22, Math.min(22, dx * 0.4));
          if (clampedY > dragRef.current.maxPullY) {
            dragRef.current.maxPullY = clampedY;
          }
          setPullOffset({ x: clampedX, y: clampedY });

          // Tactile switch snap right as cord passes threshold during drag
          if (clampedY >= 26 && !dragRef.current.toggledDuringDrag) {
            dragRef.current.toggledDuringDrag = true;
            toggleLamp(false);
          }
        };

        const onUp = (upEv: PointerEvent) => {
          if (!dragRef.current.active) return;
          const st = dragRef.current;
          st.active = false;
          setIsDragging(false);
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onUp);

          const dx = upEv.clientX - st.startX;
          const dy = upEv.clientY - st.startY;
          const curY = dy > 0 ? Math.min(54, dy * 0.72) : Math.max(-6, dy * 0.25);
          const curX = Math.max(-22, Math.min(22, dx * 0.4));

          if (!st.toggledDuringDrag && (!st.moved || st.maxPullY >= 14)) {
            toggleLamp(!st.moved);
            if (st.moved) animateSpringBack(curX, curY);
          } else {
            animateSpringBack(curX, curY);
          }
        };

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);
      },
      [animateSpringBack, toggleLamp]
    );

    const tone = LAMP_TONES[toneId];

    // Pull-chain geometry anchored beneath right underside of lampshade
    const anchorX = 192;
    const anchorY = 158;
    const restLen = 84;
    const knobX = anchorX + pullOffset.x;
    const knobY = anchorY + restLen + pullOffset.y;
    const ctrlX = anchorX + pullOffset.x * 0.35;
    const ctrlY = anchorY + (restLen + pullOffset.y) * 0.52;
    const chainPath = `M ${anchorX} ${anchorY} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${knobX.toFixed(1)} ${knobY.toFixed(1)}`;

    // Sample beads along quadratic curve
    const beadCount = 9;
    const beads = Array.from({ length: beadCount }, (_, idx) => {
      const t = (idx + 1) / (beadCount + 1);
      const inv = 1 - t;
      const bx = inv * inv * anchorX + 2 * inv * t * ctrlX + t * t * knobX;
      const by = inv * inv * anchorY + 2 * inv * t * ctrlY + t * t * knobY;
      return h("circle", {
        key: `bead-${idx}`,
        cx: bx.toFixed(1),
        cy: by.toFixed(1),
        r: 1.5,
        fill: isLit ? tone.brassSpec : "#6e685e",
        opacity: isLit ? 0.92 : 0.7,
      });
    });

    const isAdmin = props.mode === "admin";

    return h(
      "div",
      {
        className: "fma-lamp-scene",
        "data-lit": isLit ? "true" : "false",
        "data-tone": toneId,
      },
      // Ambient lighting layers
      h("div", { className: "fma-lamp-room-glow", "aria-hidden": "true" }),
      h("div", { className: "fma-lamp-wall-wash", "aria-hidden": "true" }),
      h("div", { className: "fma-lamp-floor-plane", "aria-hidden": "true" }),
      h("div", { className: "fma-lamp-vignette", "aria-hidden": "true" }),

      // Top minimal bar with Back to Homepage
      h(
        "div",
        { className: "fma-lamp-topbar" },
        props.onBack
          ? h(
              "button",
              {
                type: "button",
                onClick: props.onBack,
                className: "fma-lamp-back-btn",
              },
              h(icons.BackIcon, { className: "w-3.5 h-3.5" }),
              h("span", null, "হোমপেজে ফিরুন")
            )
          : h("div", null),
        h("div", null)
      ),

      // Two-column responsive stage
      h(
        "main",
        { className: "fma-lamp-stage" },

        // LEFT: Interactive Pleated Tripod Floor Lamp
        h(
          "div",
          { className: "fma-lamp-column" },
          h(
            "div",
            { className: "fma-lamp-svg-wrap" },
            // Atmospheric cones & floor pool
            h("div", { className: "fma-lamp-top-cone", "aria-hidden": "true" }),
            h("div", { className: "fma-lamp-shade-halo", "aria-hidden": "true" }),
            h("div", { className: "fma-lamp-cone", "aria-hidden": "true" }),
            h("div", { className: "fma-lamp-floor-pool", "aria-hidden": "true" }),

            // Floating warm dust motes inside the beam when lit
            isLit
              ? DUST_MOTES.map((m, idx) =>
                  h("span", {
                    key: `mote-${idx}`,
                    className: "fma-lamp-mote",
                    "aria-hidden": "true",
                    style: {
                      left: m.left,
                      top: m.top,
                      width: `${m.size}px`,
                      height: `${m.size}px`,
                      "--dur": m.dur,
                      "--delay": m.delay,
                    },
                  })
                )
              : null,

            // Sculpted Floor Lamp SVG
            h(
              "svg",
              {
                viewBox: "0 0 320 480",
                width: "100%",
                height: "100%",
                role: "img",
                "aria-label": isLit
                  ? "Lit pleated floor lamp. Pull cord to turn off."
                  : "Unlit pleated floor lamp. Pull cord to turn on and sign in.",
                style: { overflow: "visible", position: "relative", zIndex: 2 },
              },
              h(
                "defs",
                null,
                h(
                  "radialGradient",
                  { id: "fmaBulbGlow", cx: "50%", cy: "50%", r: "50%" },
                  h("stop", { offset: "0%", stopColor: tone.bulb, stopOpacity: "1" }),
                  h("stop", { offset: "45%", stopColor: tone.core, stopOpacity: "0.75" }),
                  h("stop", { offset: "100%", stopColor: tone.swatch, stopOpacity: "0" })
                ),
                h(
                  "linearGradient",
                  { id: "fmaBrassLegOff", x1: "0%", y1: "0%", x2: "100%", y2: "100%" },
                  h("stop", { offset: "0%", stopColor: "#35312c" }),
                  h("stop", { offset: "50%", stopColor: "#23201d" }),
                  h("stop", { offset: "100%", stopColor: "#141210" })
                ),
                h(
                  "linearGradient",
                  { id: "fmaBrassLegOn", x1: "0%", y1: "0%", x2: "0%", y2: "100%" },
                  h("stop", { offset: "0%", stopColor: tone.brassSpec }),
                  h("stop", { offset: "38%", stopColor: "#9c754b" }),
                  h("stop", { offset: "78%", stopColor: "#4a3827" }),
                  h("stop", { offset: "100%", stopColor: "#2d2219" })
                ),
                h(
                  "linearGradient",
                  { id: "fmaKnobGrad", x1: "25%", y1: "15%", x2: "80%", y2: "90%" },
                  h("stop", { offset: "0%", stopColor: isLit ? tone.core : "#c7b18a" }),
                  h("stop", { offset: "55%", stopColor: isLit ? tone.swatch : "#7c694b" }),
                  h("stop", { offset: "100%", stopColor: isLit ? "#6b3e1b" : "#3a3022" })
                ),
                h(
                  "radialGradient",
                  { id: "fmaFootShadow", cx: "50%", cy: "50%", r: "50%" },
                  h("stop", { offset: "0%", stopColor: "#000000", stopOpacity: "0.75" }),
                  h("stop", { offset: "100%", stopColor: "#000000", stopOpacity: "0" })
                ),
                h(
                  "filter",
                  { id: "fmaSoftBlur", x: "-30%", y: "-30%", width: "160%", height: "160%" },
                  h("feGaussianBlur", { stdDeviation: "4" })
                )
              ),

              // Subtle floor shadows beneath tripod feet
              h("ellipse", { cx: 160, cy: 446, rx: 108, ry: 14, fill: "url(#fmaFootShadow)", opacity: isLit ? 0.5 : 0.75 }),
              h("ellipse", { cx: 90, cy: 447, rx: 22, ry: 4.5, fill: "url(#fmaFootShadow)" }),
              h("ellipse", { cx: 230, cy: 447, rx: 22, ry: 4.5, fill: "url(#fmaFootShadow)" }),
              h("ellipse", { cx: 160, cy: 430, rx: 18, ry: 3.5, fill: "url(#fmaFootShadow)" }),

              // Tripod Stand — rear center leg
              h("polygon", {
                points: "157.5,190 162.5,190 161.4,429 158.6,429",
                fill: isLit ? "url(#fmaBrassLegOn)" : "url(#fmaBrassLegOff)",
                opacity: 0.78,
              }),
              // Tripod Stand — left splayed leg
              h("polygon", {
                points: "153.5,190 159.5,190 92.2,446 88.2,445",
                fill: isLit ? "url(#fmaBrassLegOn)" : "url(#fmaBrassLegOff)",
              }),
              // Tripod Stand — right splayed leg
              h("polygon", {
                points: "160.5,190 166.5,190 231.8,445 227.8,446",
                fill: isLit ? "url(#fmaBrassLegOn)" : "url(#fmaBrassLegOff)",
              }),
              // Specular reflection edges along tripod legs when lit
              isLit
                ? h(
                    "g",
                    { opacity: 0.58 },
                    h("line", { x1: 158, y1: 192, x2: 91.5, y2: 438, stroke: tone.core, strokeWidth: 0.9 }),
                    h("line", { x1: 162, y1: 192, x2: 228.5, y2: 438, stroke: tone.core, strokeWidth: 0.9 }),
                    h("line", { x1: 160, y1: 192, x2: 160, y2: 422, stroke: tone.brassSpec, strokeWidth: 0.7 })
                  )
                : null,

              // Brass foot caps
              h("rect", { x: 87.2, y: 441, width: 5.5, height: 6.5, rx: 1.5, fill: isLit ? tone.brassSpec : "#4f473c", transform: "rotate(14 90 444)" }),
              h("rect", { x: 227.3, y: 441, width: 5.5, height: 6.5, rx: 1.5, fill: isLit ? tone.brassSpec : "#4f473c", transform: "rotate(-14 230 444)" }),
              h("rect", { x: 158.1, y: 425, width: 3.8, height: 5.5, rx: 1.2, fill: isLit ? "#a88358" : "#3a352f" }),

              // Tripod upper yoke collar & stem
              h("rect", { x: 156, y: 150, width: 8, height: 40, fill: isLit ? "url(#fmaBrassLegOn)" : "#282522" }),
              h("rect", { x: 149, y: 185, width: 22, height: 8, rx: 3.5, fill: isLit ? tone.brassSpec : "#3e3932" }),
              h("rect", { x: 151.5, y: 193, width: 17, height: 4.5, rx: 2, fill: isLit ? "#7c5b37" : "#25221e" }),
              // Subtle lower horizontal tie ring
              h("line", { x1: 138, y1: 266, x2: 182, y2: 266, stroke: isLit ? "#7c5b37" : "#23201c", strokeWidth: 1.4 }),

              // Lamp underside rim shadow / luminous opening
              h("ellipse", {
                cx: 160,
                cy: 158,
                rx: 88,
                ry: 13,
                fill: isLit ? tone.rimBottom : "#0e0f13",
                stroke: isLit ? tone.core : "#1d1f26",
                strokeWidth: 1,
              }),
              // Visible inner bulb hotspot peeking under shade when lit
              isLit
                ? h(
                    "g",
                    null,
                    h("ellipse", { cx: 160, cy: 158, rx: 72, ry: 10, fill: "url(#fmaBulbGlow)", filter: "url(#fmaSoftBlur)" }),
                    h("ellipse", { cx: 160, cy: 157, rx: 16, ry: 7.5, fill: tone.bulb })
                  )
                : null,

              // Pull-chain cord (interactive pointer drag + click)
              h("path", {
                d: chainPath,
                fill: "none",
                stroke: isLit ? tone.brassSpec : "#655f55",
                strokeWidth: 1.3,
                strokeLinecap: "round",
              }),
              beads,

              // Subtle angled guide line pointing from bead to hint text
              h("path", {
                d: `M ${(knobX + 10).toFixed(1)} ${(knobY - 2).toFixed(1)} L ${(knobX + 34).toFixed(1)} ${(knobY - 12).toFixed(1)}`,
                fill: "none",
                stroke: isLit ? "rgba(255,240,220,0.22)" : "rgba(243,198,138,0.34)",
                strokeWidth: 0.9,
                strokeDasharray: "2 3",
                opacity: isDragging ? 0 : 1,
              }),

              // Turned brass pull knob + generous invisible touch hit area
              h(
                "g",
                {
                  className: "fma-lamp-cord-hit",
                  role: "button",
                  tabIndex: 0,
                  "aria-label": isLit ? "Turn lamp off" : "Turn lamp on to show login form",
                  "aria-pressed": isLit,
                  onPointerDown: handleCordPointerDown,
                  onKeyDown: (ev: any) => {
                    if (ev.key === "Enter" || ev.key === " ") {
                      ev.preventDefault();
                      toggleLamp(true);
                    }
                  },
                },
                // Subtle soft halo on knob when OFF so users instantly spot it
                !isLit
                  ? h("circle", {
                      cx: knobX,
                      cy: knobY + 5,
                      r: 14,
                      fill: "rgba(243, 177, 94, 0.14)",
                      filter: "url(#fmaSoftBlur)",
                    })
                  : null,
                // Invisible comfortable 48px touch target
                h("circle", { cx: knobX, cy: knobY + 4, r: 26, fill: "transparent" }),
                // Brass collar
                h("rect", {
                  x: knobX - 2.3,
                  y: knobY - 2,
                  width: 4.6,
                  height: 3.5,
                  rx: 1,
                  fill: isLit ? tone.core : "#9b8a6d",
                }),
                // Turned acorn pull bead
                h("ellipse", {
                  cx: knobX,
                  cy: knobY + 6,
                  rx: 5.2,
                  ry: 7.2,
                  fill: "url(#fmaKnobGrad)",
                  stroke: isLit ? tone.core : "rgba(255,235,205,0.28)",
                  strokeWidth: 0.7,
                }),
                // Specular highlight dot on brass bead
                h("ellipse", {
                  cx: knobX - 1.6,
                  cy: knobY + 3.4,
                  rx: 1.2,
                  ry: 2.1,
                  fill: "#ffffff",
                  opacity: isLit ? 0.8 : 0.45,
                })
              ),

              // Top opening ellipse of pleated shade
              h("ellipse", {
                cx: 160,
                cy: 56,
                rx: 54,
                ry: 7,
                fill: isLit ? tone.core : "#0c0d11",
                stroke: isLit ? tone.rimTop : "#262830",
                strokeWidth: 1,
              }),

              // Interactive Lampshade group (click shade also toggles)
              h(
                "g",
                {
                  className: "fma-lamp-shade-hit",
                  onClick: () => toggleLamp(true),
                },
                // UNLIT sculpted dark matte pleated shade
                h(
                  "g",
                  null,
                  SHADE_PLEATS.map((p) => {
                    const base = p.isRidge
                      ? mixHex("#2a2c35", "#16171d", p.centerDist * 0.85)
                      : mixHex("#181920", "#0d0e12", p.centerDist * 0.9);
                    return h("polygon", {
                      key: `off-${p.key}`,
                      points: p.points,
                      fill: base,
                      stroke: "#090a0d",
                      strokeWidth: 0.35,
                    });
                  }),
                  // Faint ambient rim highlight across upper curve when OFF
                  h("path", {
                    d: "M 106 56 Q 160 63 214 56",
                    fill: "none",
                    stroke: "rgba(255,255,255,0.14)",
                    strokeWidth: 1.2,
                  }),
                  h("path", {
                    d: "M 71 158 Q 160 169 249 158",
                    fill: "none",
                    stroke: "rgba(255,255,255,0.08)",
                    strokeWidth: 1.2,
                  })
                ),

                // LIT translucent glowing pleated shade
                h(
                  "g",
                  { className: "fma-lamp-lit-layer" },
                  SHADE_PLEATS.map((p) => {
                    const falloff = Math.pow(p.centerDist, 1.35);
                    const fill = p.isRidge
                      ? mixHex(tone.ridgeCenter, tone.ridgeEdge, falloff)
                      : mixHex(tone.valleyCenter, tone.valleyEdge, falloff);
                    return h("polygon", {
                      key: `on-${p.key}`,
                      points: p.points,
                      fill,
                      stroke: mixHex(tone.core, tone.valleyEdge, 0.4 + falloff * 0.45),
                      strokeWidth: 0.35,
                    });
                  }),
                  // Inner bulb soft radial translucency right through center of pleats
                  h("ellipse", {
                    cx: 160,
                    cy: 112,
                    rx: 46,
                    ry: 38,
                    fill: "url(#fmaBulbGlow)",
                    opacity: 0.52,
                    style: { pointerEvents: "none" },
                  }),
                  // Woven fabric trim bands top & bottom
                  h("path", {
                    d: "M 106 56 Q 160 63 214 56",
                    fill: "none",
                    stroke: tone.rimTop,
                    strokeWidth: 2,
                    opacity: 0.9,
                  }),
                  h("path", {
                    d: "M 71 158 Q 160 169 249 158",
                    fill: "none",
                    stroke: tone.rimBottom,
                    strokeWidth: 2.2,
                    opacity: 0.92,
                  })
                )
              )
            ),

            // Micro callout label beside the pull chain (matching video)
            h(
              "div",
              {
                className: "fma-lamp-hint",
                style: {
                  opacity: isDragging ? 0 : 1,
                  transform: `translate3d(${(pullOffset.x * 0.4).toFixed(1)}px, ${(pullOffset.y * 0.5).toFixed(1)}px, 0)`,
                },
              },
              h(
                "span",
                { className: "fma-lamp-hint-title" },
                isLit ? "Pull again to dim" : "Pull cord to light up"
              ),
              h(
                "span",
                { className: "fma-lamp-hint-sub" },
                isLit ? "আলো নেভাতে টানুন" : "টেনে আলো জ্বালান"
              )
            )
          ),

          // Quiet accessible quick button shown only when lamp is OFF
          h(
            "button",
            {
              type: "button",
              className: "fma-lamp-off-cta",
              onClick: () => toggleLamp(true),
            },
            "লগইন প্যানেল খুলতে ল্যাম্প জ্বালান"
          )
        ),

        // RIGHT: Warmly Illuminated Frosted Glass Login Card
        h(
          "div",
          {
            className: "fma-lamp-card-wrap",
            "aria-hidden": !isLit,
          },
          h(
            "section",
            { className: "fma-lamp-card" },

            // Brand header row + interactive lamp warmth color swatches
            h(
              "div",
              { className: "fma-lamp-brand-row" },
              h(
                "div",
                { className: "fma-lamp-brand" },
                h(
                  "span",
                  { className: "fma-lamp-brand-mark" },
                  h(icons.ShieldIcon, { className: "w-3.5 h-3.5" })
                ),
                h("span", null, "FMA 2025")
              ),
              h(
                "div",
                { className: "fma-lamp-swatches", role: "group", "aria-label": "Lamp warmth tone" },
                (["amber", "peach", "rose"] as const).map((id) => {
                  const p = LAMP_TONES[id];
                  return h("button", {
                    key: id,
                    type: "button",
                    className: "fma-lamp-swatch",
                    "data-active": toneId === id ? "true" : "false",
                    "aria-label": p.label,
                    title: p.label,
                    style: { backgroundColor: p.swatch, color: p.swatch },
                    onClick: () => setToneId(id),
                  });
                })
              )
            ),

            // Editorial serif headline matching video
            h("h1", { className: "fma-lamp-heading" }, "Welcome back."),
            h("p", { className: "fma-lamp-heading-sub" }, "The light’s on for you."),
            h(
              "p",
              { className: "fma-lamp-org-meta" },
              "Friends Multipurpose Association · ২০২৫"
            ),

            // Segmented Shareholder / Master Admin mode toggle
            h(
              "div",
              { className: "fma-lamp-tabs", role: "tablist", "aria-label": "Login role" },
              h(
                "button",
                {
                  type: "button",
                  role: "tab",
                  "aria-selected": !isAdmin,
                  "data-active": !isAdmin ? "true" : "false",
                  className: "fma-lamp-tab",
                  onClick: () => props.onModeChange("shareholder"),
                },
                h(icons.UsersIcon, { className: "w-3.5 h-3.5" }),
                h("span", null, "Shareholder")
              ),
              h(
                "button",
                {
                  type: "button",
                  role: "tab",
                  "aria-selected": isAdmin,
                  "data-active": isAdmin ? "true" : "false",
                  className: "fma-lamp-tab",
                  onClick: () => props.onModeChange("admin"),
                },
                h(icons.ShieldIcon, { className: "w-3.5 h-3.5" }),
                h("span", null, "Master Admin")
              )
            ),

            // Login Form (preserving exact security hardening & autoComplete settings)
            h(
              "form",
              {
                onSubmit: props.onSubmit,
                autoComplete: "off",
              },
              // User ID
              h(
                "div",
                { className: "fma-lamp-field" },
                h(
                  "div",
                  { className: "fma-lamp-label-row" },
                  h(
                    "label",
                    { className: "fma-lamp-label", htmlFor: "fma_lamp_uid" },
                    isAdmin ? "Master Admin User ID" : "Shareholder User ID (ID No.)"
                  )
                ),
                h(
                  "div",
                  { className: "fma-lamp-input-box" },
                  h(icons.UserIcon, { className: "fma-lamp-input-icon" }),
                  h("input", {
                    id: "fma_lamp_uid",
                    ref: uidInputRef,
                    type: "text",
                    name: "fma_login_uid",
                    value: props.userId,
                    onChange: (ev: any) => props.onUserIdChange(ev.target.value),
                    className: "fma-lamp-input",
                    placeholder: isAdmin ? "Enter Admin User ID" : "Enter your User ID",
                    required: true,
                    autoComplete: "off",
                    tabIndex: isLit ? 0 : -1,
                  })
                )
              ),

              // Password
              h(
                "div",
                { className: "fma-lamp-field" },
                h(
                  "div",
                  { className: "fma-lamp-label-row" },
                  h(
                    "label",
                    { className: "fma-lamp-label", htmlFor: "fma_lamp_pwd" },
                    "Password"
                  ),
                  h(
                    "button",
                    {
                      type: "button",
                      onClick: props.onTogglePassword,
                      className: "fma-lamp-toggle-pwd",
                      tabIndex: isLit ? 0 : -1,
                    },
                    props.showPassword ? "Hide" : "Show"
                  )
                ),
                h(
                  "div",
                  { className: "fma-lamp-input-box" },
                  h(icons.LockIcon, { className: "fma-lamp-input-icon" }),
                  h("input", {
                    id: "fma_lamp_pwd",
                    type: props.showPassword ? "text" : "password",
                    name: "fma_login_pwd",
                    value: props.password,
                    onChange: (ev: any) => props.onPasswordChange(ev.target.value),
                    className: "fma-lamp-input",
                    placeholder: isAdmin ? "Enter Master Admin Password" : "Enter your password",
                    required: true,
                    autoComplete: "new-password",
                    tabIndex: isLit ? 0 : -1,
                  }),
                  h(
                    "button",
                    {
                      type: "button",
                      onClick: props.onTogglePassword,
                      className: "fma-lamp-eye-btn",
                      "aria-label": props.showPassword ? "Hide password" : "Show password",
                      tabIndex: isLit ? 0 : -1,
                    },
                    props.showPassword
                      ? h(icons.EyeOffIcon, { className: "w-4 h-4" })
                      : h(icons.EyeIcon, { className: "w-4 h-4" })
                  )
                )
              ),

              // Inline error alert
              props.error
                ? h(
                    "div",
                    { className: "fma-lamp-error", role: "alert" },
                    props.error
                  )
                : null,

              // Glowing Primary Submit Button
              h(
                "button",
                {
                  type: "submit",
                  disabled: props.loading,
                  className: "fma-lamp-submit",
                  tabIndex: isLit ? 0 : -1,
                },
                props.loading
                  ? h("div", { className: "fma-lamp-spinner" })
                  : h(
                      React.Fragment,
                      null,
                      h("span", null, isAdmin ? "Sign in as Admin" : "Sign in"),
                      h("span", { "aria-hidden": "true" }, "→")
                    )
              )
            ),

            // Register new shareholder
            h("div", { className: "fma-lamp-divider" }, "Not registered yet?"),
            h(
              "button",
              {
                type: "button",
                onClick: props.onOpenRegister,
                className: "fma-lamp-register-btn",
                tabIndex: isLit ? 0 : -1,
              },
              h(icons.UserPlusIcon, { className: "w-4 h-4" }),
              h("span", null, "Register as a New Shareholder")
            ),

            // Quiet footer line with dim lamp control
            h(
              "div",
              { className: "fma-lamp-card-foot" },
              h("span", null, "Secure Portal"),
              h(
                "button",
                {
                  type: "button",
                  className: "fma-lamp-dim-link",
                  onClick: () => toggleLamp(true),
                  tabIndex: isLit ? 0 : -1,
                },
                "Dim lamp"
              )
            )
          )
        )
      ),

      // Preserve existing registration modal outside card transform/blur stack
      props.registerModal || null
    );
  };
}
