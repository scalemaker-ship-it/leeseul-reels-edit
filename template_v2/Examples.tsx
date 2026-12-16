import React, { useLayoutEffect, useMemo, useRef } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { createNoise3D } from "simplex-noise";
import * as THREE from "../vendor/node_modules/three";

// 실제 결과물 예시 — 도구 이름 카드 대신 "이걸로 이런 게 나온다"를 보여주는 장면들
export const PINK = "#f2457f";
export const INK = "#2a1a22";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const mulberry = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const card: React.CSSProperties = { borderRadius: 28, overflow: "hidden", boxShadow: "0 30px 70px rgba(120,30,60,0.22)" };
const winBar = (title: string, dark = true) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 20px", background: dark ? "#2b2b30" : "#f3f1f2" }}>
    {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 15, height: 15, borderRadius: 8, background: c }} />)}
    <span style={{ marginLeft: 12, color: dark ? "#c9c9d2" : "#6b5a62", fontSize: 24, fontFamily: "BookkL", letterSpacing: -0.5 }}>{title}</span>
  </div>
);

// ── 하이퍼프레임: HTML 코드 → 그래픽 얹힌 영상 ──
export const HyperDemo: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const code = ['<div class="caption">', '  오늘의 매출 리포트', '</div>', '<div class="chart"', '  data="32,58,74,96">'];
  const chars = Math.floor(interpolate(frame, [4, Math.min(40, dur * 0.45)], [0, code.join("").length], clamp));
  let left = chars;
  const v = spring({ frame: frame - Math.min(36, dur * 0.4), fps, config: { damping: 13, stiffness: 140 } });
  const bars = [32, 58, 74, 96];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ ...card, width: 350, background: "#1e1e24" }}>
        {winBar("index.html")}
        <div style={{ padding: "18px 20px 24px", fontFamily: "Menlo, monospace", fontSize: 20, lineHeight: 1.6, color: "#e6e6ef", minHeight: 230 }}>
          {code.map((l, i) => { const s = l.slice(0, Math.max(0, left)); left -= l.length; return <div key={i} style={{ whiteSpace: "pre", color: l.trim().startsWith("<") ? "#ff8fb4" : "#e6e6ef" }}>{s}</div>; })}
        </div>
      </div>
      <div style={{ fontSize: 60, color: PINK, fontFamily: "Wild", opacity: v }}>→</div>
      <div style={{ ...card, width: 430, height: 310, position: "relative", background: "linear-gradient(160deg,#3a2a52,#13121c)", transform: `scale(${interpolate(v, [0, 1], [0.7, 1])})`, opacity: v }}>
        <div style={{ position: "absolute", top: 14, left: 16, background: PINK, color: "white", fontSize: 20, fontFamily: "BookkB", padding: "4px 12px", borderRadius: 8 }}>video.mp4</div>
        <div style={{ position: "absolute", left: 50, right: 50, bottom: 90, height: 150, display: "flex", alignItems: "flex-end", gap: 26 }}>
          {bars.map((b, i) => {
            const g = spring({ frame: frame - Math.min(36, dur * 0.4) - 6 - i * 4, fps, config: { damping: 12, stiffness: 160 } });
            return <div key={i} style={{ flex: 1, height: `${b * g}%`, borderRadius: "10px 10px 0 0", background: i === 3 ? PINK : "rgba(255,255,255,0.75)" }} />;
          })}
        </div>
        <div style={{ position: "absolute", bottom: 26, width: "100%", textAlign: "center" }}>
          <span style={{ background: "white", color: "#111", fontFamily: "BookkL", fontSize: 30, padding: "6px 16px", letterSpacing: -1,
            opacity: interpolate(frame, [Math.min(50, dur * 0.6), Math.min(54, dur * 0.65)], [0, 1], clamp) }}>오늘의 매출 리포트</span>
        </div>
      </div>
    </div>
  );
};

// ── 리모션: 같은 틀 + 데이터만 교체 ──
const THUMBS = [
  ["다이어트 식단 7일", "#ff8fb4"], ["강남 브런치 BEST 5", "#ffb36b"], ["월 100만원 부업", "#7fb8ff"], ["아이폰 숨은 기능", "#9b8cff"],
  ["10분 홈트 루틴", "#5fd3a5"], ["제주 3박 4일 코스", "#ffd166"], ["엑셀 단축키 10개", "#6ee0e0"], ["자취 요리 3가지", "#ff7a7a"], ["면접 질문 TOP 5", "#c49bff"],
];
const Thumb: React.FC<{ i: number; w: number }> = ({ i, w }) => {
  const [t, c] = THUMBS[i % THUMBS.length];
  return (
    <div style={{ width: w, height: w * 0.5625, borderRadius: w * 0.05, background: `linear-gradient(135deg, ${c}, #2a1a22)`, position: "relative", overflow: "hidden", boxShadow: "0 10px 26px rgba(80,20,40,0.2)" }}>
      <div style={{ position: "absolute", left: w * 0.06, bottom: w * 0.07, right: w * 0.06, fontFamily: "BookkB", fontSize: w * 0.085, color: "white", letterSpacing: -1, lineHeight: 1.15, textShadow: "0 2px 8px rgba(0,0,0,0.35)" }}>{t}</div>
      <div style={{ position: "absolute", right: w * 0.05, top: w * 0.05, width: w * 0.16, height: w * 0.16, borderRadius: "50%", background: "rgba(255,255,255,0.85)" }} />
    </div>
  );
};
export const RemotionSwap: React.FC<{ dur: number }> = () => {
  const frame = useCurrentFrame();
  const i = Math.floor(Math.max(0, frame - 6) / 9);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
      <div style={{ ...card, width: 330, background: "#1e1e24" }}>
        {winBar("data.json")}
        <div style={{ padding: "16px 20px 22px", fontFamily: "Menlo, monospace", fontSize: 22, color: "#e6e6ef", lineHeight: 1.6 }}>
          <div>{"{"}</div>
          <div>&nbsp;&nbsp;<span style={{ color: "#ff8fb4" }}>"title"</span>:</div>
          <div style={{ color: "#ffd166", background: "rgba(255,255,255,0.08)", padding: "0 6px" }}>&nbsp;&nbsp;"{THUMBS[i % 9][0]}"</div>
          <div>{"}"}</div>
        </div>
      </div>
      <div style={{ fontSize: 60, color: PINK, fontFamily: "Wild" }}>→</div>
      <div style={{ transform: `scale(${interpolate((frame - 6) % 9, [0, 3], [0.94, 1], clamp)})` }}><Thumb i={i} w={500} /></div>
    </div>
  );
};
export const RemotionGrid: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = Math.round(interpolate(frame, [0, Math.max(20, dur * 0.7)], [1, 100], { ...clamp, easing: (t) => t * t }));
  return (
    <div style={{ position: "relative" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 220px)", gap: 14 }}>
        {Array.from({ length: 12 }).map((_, k) => {
          const sp = spring({ frame: frame - k * 2, fps, config: { damping: 12, stiffness: 220 } });
          return <div key={k} style={{ transform: `scale(${sp})`, opacity: sp }}><Thumb i={k} w={220} /></div>;
        })}
      </div>
      <div style={{ position: "absolute", right: -20, bottom: -40, background: PINK, color: "white", fontFamily: "Wild", fontSize: 76, padding: "8px 30px", borderRadius: 26,
        letterSpacing: -3, boxShadow: "0 16px 40px rgba(242,69,127,0.45)", transform: "rotate(-4deg)" }}>× {n}</div>
    </div>
  );
};

// ── 블렌더 MCP: 클로드가 만든 3D 도넛 (three.js 실시간 렌더) ──
export const Blender3D: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef<any>(null);
  const W = 860, H = 500;
  useLayoutEffect(() => {
    if (!st.current) {
      const r = new THREE.WebGLRenderer({ canvas: ref.current!, antialias: true, preserveDrawingBuffer: true });
      r.setSize(W, H, false); r.setClearColor(0x3d3d3d); r.localClippingEnabled = true;
      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(36, W / H, 0.1, 100); cam.position.set(0, 2.6, 4.6); cam.lookAt(0, 0.1, 0);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x553344, 1.4));
      const d = new THREE.DirectionalLight(0xffffff, 2.2); d.position.set(3, 5, 2); scene.add(d);
      const grid = new THREE.GridHelper(12, 24, 0x5a5a5a, 0x4a4a4a); grid.position.y = -0.5; scene.add(grid);
      const g = new THREE.Group(); scene.add(g);
      const dough = new THREE.Mesh(new THREE.TorusGeometry(1, 0.44, 48, 120), new THREE.MeshStandardMaterial({ color: 0xd9a066, roughness: 0.7 }));
      dough.rotation.x = Math.PI / 2; g.add(dough);
      const icing = new THREE.Mesh(new THREE.TorusGeometry(1, 0.47, 48, 120), new THREE.MeshStandardMaterial({ color: 0xff7aa8, roughness: 0.35,
        clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.06)] }));
      icing.rotation.x = Math.PI / 2; g.add(icing);
      const rnd = mulberry(7); const spr: THREE.Mesh[] = [];
      const cols = [0xffffff, 0xffd166, 0x7fb8ff, 0x5fd3a5, 0xffffff];
      for (let k = 0; k < 70; k++) {
        const a = rnd() * Math.PI * 2, rr = 1 + (rnd() - 0.5) * 0.6, y = Math.sqrt(Math.max(0, 0.47 * 0.47 - (rr - 1) * (rr - 1)));
        const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.09, 4, 8), new THREE.MeshStandardMaterial({ color: cols[k % 5] }));
        m.position.set(Math.cos(a) * rr, y + 0.01, Math.sin(a) * rr); m.rotation.set(Math.PI / 2, rnd() * 3, rnd() * 3); g.add(m); spr.push(m);
      }
      st.current = { r, scene, cam, g, dough, icing, spr };
    }
    const { r, scene, cam, g, dough, icing, spr } = st.current;
    const p1 = ease(interpolate(frame, [0, 10], [0, 1], clamp));
    const p2 = interpolate(frame, [10, 20], [0, 1], clamp);
    dough.scale.setScalar(Math.max(0.001, p1));
    icing.visible = p2 > 0; icing.position.y = (1 - ease(p2)) * 1.4;
    spr.forEach((m: THREE.Mesh, k: number) => { m.visible = frame > 20 + (k % 14); });
    g.rotation.y = frame * 0.035;
    r.render(scene, cam);
  }, [frame]);
  const msg = "도넛 3D로 만들어줘";
  return (
    <div style={{ ...card, width: W, background: "#2b2b30", position: "relative" }}>
      {winBar("Blender · Claude MCP 연결됨")}
      <canvas ref={ref} width={W} height={H} style={{ width: W, height: H, display: "block" }} />
      <div style={{ position: "absolute", left: 22, top: 74, background: "rgba(20,20,24,0.85)", color: "white", fontFamily: "BookkL", fontSize: 28, padding: "10px 18px",
        borderRadius: 14, letterSpacing: -1, border: `2px solid ${PINK}` }}>
        <span style={{ color: "#d97757" }}>✻ </span>{msg.slice(0, Math.floor(interpolate(frame, [0, 12], [0, msg.length], clamp)))}
      </div>
    </div>
  );
};

// ── 매님: 3b1b 스타일 설명 애니메이션 (원 → 사인파) ──
export const ManimDemo: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const W = 860, H = 470, cx = 170, cy = 235, R = 110, x0 = 330;
  const th = frame * 0.12;
  const draw = interpolate(frame, [0, 14], [0, 1], clamp);
  const pts: string[] = [];
  for (let k = 0; k <= Math.floor(th * 40); k++) {
    const t = k / 40; const x = x0 + t * 70; if (x > W - 30) break;
    pts.push(`${x},${cy - R * Math.sin(th - t)}`);
  }
  const px = cx + R * Math.cos(th), py = cy - R * Math.sin(th);
  return (
    <div style={{ ...card, width: W, background: "#1c1c1c" }}>
      <svg width={W} height={H}>
        <line x1={30} y1={cy} x2={W - 20} y2={cy} stroke="#888" strokeWidth={2} />
        <line x1={x0} y1={40} x2={x0} y2={H - 40} stroke="#888" strokeWidth={2} />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="#58c4dd" strokeWidth={5} strokeDasharray={2 * Math.PI * R} strokeDashoffset={2 * Math.PI * R * (1 - draw)} />
        <line x1={cx} y1={cy} x2={px} y2={py} stroke="white" strokeWidth={3} opacity={draw} />
        <line x1={px} y1={py} x2={x0} y2={py} stroke="#fc6255" strokeWidth={2} strokeDasharray="8 6" opacity={draw} />
        <polyline points={pts.join(" ")} fill="none" stroke="#ffff00" strokeWidth={5} />
        <circle cx={px} cy={py} r={9} fill="#fc6255" opacity={draw} />
        <circle cx={x0} cy={py} r={9} fill="#ffff00" opacity={draw} />
        <text x={W - 250} y={70} fill="white" fontSize={42} fontFamily="Times New Roman, serif" fontStyle="italic" opacity={interpolate(frame, [10, 20], [0, 1], clamp)}>y = sin(θ)</text>
      </svg>
    </div>
  );
};

// ── 알고리즘 아트: 솜사탕 구름 + 내리는 눈 (코드로 그린 생성형 그림) ──
export const AlgoArt: React.FC<{ dur: number }> = () => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const W = 860, H = 500;
  const noise = useMemo(() => createNoise3D(mulberry(5)), []);
  const flakes = useMemo(() => { const r = mulberry(21); return Array.from({ length: 140 }, () => ({ x: r() * W, y: r() * H, z: 0.3 + r() * 0.7, ph: r() * 6.28 })); }, []);
  const puffs = useMemo(() => { const r = mulberry(9); const cols = ["255,182,213", "255,214,232", "214,196,255", "190,226,255", "255,236,244"];
    return Array.from({ length: 46 }, (_, i) => ({ x: r() * W, y: 120 + r() * 300, rad: 60 + r() * 110, c: cols[i % cols.length], sp: 0.2 + r() * 0.5 })); }, []);
  useLayoutEffect(() => {
    const c = ref.current!.getContext("2d")!;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#ffd9ea"); g.addColorStop(0.55, "#f3dcff"); g.addColorStop(1, "#d6ecff");
    c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, W, H);
    // 솜사탕 구름: 부드러운 원 그라데이션을 노이즈로 천천히 흔들며 겹치기
    c.globalCompositeOperation = "source-over";
    puffs.forEach((p, i) => {
      const dx = noise(i * 0.3, 0, frame * 0.008) * 40 + frame * p.sp;
      const dy = noise(0, i * 0.3, frame * 0.008) * 24;
      const x = ((p.x + dx) % (W + 300)) - 150, y = p.y + dy;
      const rg = c.createRadialGradient(x, y, 0, x, y, p.rad);
      rg.addColorStop(0, `rgba(${p.c},0.95)`); rg.addColorStop(0.55, `rgba(${p.c},0.55)`); rg.addColorStop(1, `rgba(${p.c},0)`);
      c.fillStyle = rg; c.beginPath(); c.arc(x, y, p.rad, 0, Math.PI * 2); c.fill();
    });
    // 반짝이는 눈송이(원근감: 가까울수록 크고 빠르고 흐림)
    flakes.forEach((f, i) => {
      const y = (f.y + frame * (0.8 + f.z * 2.2)) % (H + 20) - 10;
      const x = f.x + Math.sin(frame * 0.05 + f.ph) * 12 * f.z;
      const r = 1.5 + f.z * 4.5;
      const rg = c.createRadialGradient(x, y, 0, x, y, r * 2.2);
      rg.addColorStop(0, "rgba(255,255,255,1)"); rg.addColorStop(0.45, "rgba(255,255,255,0.8)"); rg.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = rg; c.beginPath(); c.arc(x, y, r * 2.2, 0, Math.PI * 2); c.fill();
      if (i % 9 === 0) { // 십자 반짝임
        const tw = 0.5 + 0.5 * Math.sin(frame * 0.2 + f.ph);
        c.strokeStyle = `rgba(255,255,255,${0.8 * tw})`; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(x - r * 3, y); c.lineTo(x + r * 3, y); c.moveTo(x, y - r * 3); c.lineTo(x, y + r * 3); c.stroke();
      }
    });
  }, [frame]);
  return (
    <div style={{ ...card, width: W, position: "relative" }}>
      <canvas ref={ref} width={W} height={H} style={{ display: "block" }} />
      <div style={{ position: "absolute", left: 20, bottom: 18, background: "rgba(255,255,255,0.8)", color: "#b0306a", fontFamily: "Menlo, monospace", fontSize: 22, padding: "6px 14px", borderRadius: 10 }}>generative · seed 2026</div>
    </div>
  );
};

// ── 오픈몽타주: 주제 하나 → 대본·음성·자막·렌더 파이프라인 ──
export const MontagePipe: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const steps = [["📝", "대본"], ["🎙️", "음성"], ["💬", "자막"], ["🎬", "렌더"]];
  const per = Math.max(8, (dur - 30) / 5);
  const topic = "주제: 봄 제주 여행 브이로그";
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
      <div style={{ background: "white", borderRadius: 999, padding: "16px 34px", fontFamily: "BookkL", fontSize: 40, color: INK, letterSpacing: -1, boxShadow: "0 14px 34px rgba(120,30,60,0.16)" }}>
        {topic.slice(0, Math.floor(interpolate(frame, [0, 14], [0, topic.length], clamp)))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        {steps.map(([ic, t], i) => {
          const at = 16 + i * per;
          const on = frame >= at;
          const sp = spring({ frame: frame - at, fps, config: { damping: 9, stiffness: 220 } });
          return (
            <React.Fragment key={t}>
              {i ? <div style={{ width: 40, height: 6, borderRadius: 3, background: on ? PINK : "#e8cbd4" }} /> : null}
              <div style={{ width: 160, height: 160, borderRadius: 34, background: on ? PINK : "white", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                boxShadow: on ? "0 16px 40px rgba(242,69,127,0.4)" : "0 10px 26px rgba(120,30,60,0.12)", transform: `scale(${on ? interpolate(sp, [0, 1], [0.8, 1]) : 0.92})` }}>
                <div style={{ fontSize: 60 }}>{ic}</div>
                <div style={{ fontFamily: "BookkB", fontSize: 36, color: on ? "white" : "#b58c9a", letterSpacing: -1 }}>{t}</div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
      <div style={{ width: 760, height: 22, borderRadius: 11, background: "#f3d9e1", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${interpolate(frame, [16, 16 + per * 4], [0, 100], clamp)}%`, background: PINK, borderRadius: 11 }} />
      </div>
    </div>
  );
};

export const EXAMPLES: Record<string, React.FC<{ dur: number }>> = {
  hyper: HyperDemo, rswap: RemotionSwap, rgrid: RemotionGrid, blender: Blender3D, manim: ManimDemo, algo: AlgoArt, montage: MontagePipe,
};
