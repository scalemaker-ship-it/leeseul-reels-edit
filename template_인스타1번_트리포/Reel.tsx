import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender,
  interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { EXAMPLES, PINK, INK } from "./Examples";
import * as EX2 from "./Examples2";
import * as EX3 from "./Examples3";

// 레이아웃: 훅·CTA = 얼굴 전체 화면 / 본문 = 위 절반 모션그래픽 + 아래 절반 얼굴 (@글리터 레퍼런스 구조)
const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const SPLIT = 960; // 위 패널 높이
const BS = 0.75; // below 모드: 1333×693 가상 패널을 0.75배 → 1000×520 카드
const SUB_FULL = 1300; // 얼굴 전체일 때 자막(턱 아래)
const BLUE = PINK; // 포인트 색 = 핑크

type Sub = { a: number; b: number; t: string };
type Scene = { a: number; b: number; type: string; [k: string]: any };
export type EpData = {
  total: number; faceTop: number; subs: Sub[]; scenes: Scene[]; sent: number[];
  early: number[]; sfx: { at: number; src: string; vol: number; len?: number }[];
  cta: { a: number; b: number; at: number; keyword: string; title: string; items: [string, string][] };
  ad?: string;
};

const useFonts = () => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    const faces = [
      new FontFace("BookkB", `url(${staticFile("BookkGothic_Bold.ttf")})`),
      new FontFace("ChosunGu", `url(${staticFile("ChosunGu.ttf")})`),
      new FontFace("Wild", `url(${staticFile("WildGag.ttf")})`),
      new FontFace("BookkL", `url(${staticFile("BookkGothic_Light.ttf")})`),
    ];
    Promise.all(faces.map((x) => x.load())).then((ls) => { ls.forEach((l) => document.fonts.add(l)); continueRender(h); });
  }, [h]);
};

// 연속된 장면(0.4초 이내 간격)을 한 덩어리로 묶어 분할 화면 전환을 한 번만
const blocks = (sc: Scene[]) => {
  const out: [number, number][] = [];
  [...sc].sort((x, y) => x.a - y.a).forEach((s) => {
    const l = out[out.length - 1];
    if (l && s.a - l[1] < 0.4) l[1] = Math.max(l[1], s.b); else out.push([s.a, s.b]);
  });
  return out;
};
const splitAmt = (frame: number, bl: [number, number][]) => {
  for (const [a, b] of bl) {
    const A = f(a), B = f(b);
    if (frame >= A - 1 && frame <= B + 8) return Math.min(interpolate(frame, [A, A + 8], [0, 1], { ...clamp, easing: ease }), interpolate(frame, [B, B + 8], [1, 0], { ...clamp, easing: ease }));
  }
  return 0;
};

// ── 자막: 조선굴림체 흰 박스, 한 줄, 애니메이션 없음 ──
const SubBox: React.FC<{ text: string; y: number; k?: number }> = ({ text, y, k = 1 }) => {  // k: 말자막 배율(2026-12-12 트리포 0.9)
  // *단어* 로 감싼 부분은 핑크 강조
  const plain = text.replace(/\*/g, "");
  const size = (plain.length > 15 ? Math.max(46, 64 - (plain.length - 15) * 2.6) : 64) * k;
  const parts = text.split("*");
  return (
    <div style={{ position: "absolute", top: y, width: "100%", display: "flex", justifyContent: "center", transform: "translateY(-50%)" }}>
      <div style={{ background: "white", color: "#111", fontFamily: "ChosunGu", fontSize: size, padding: `${16 * k}px ${28 * k}px ${14 * k}px`,
        whiteSpace: "nowrap", letterSpacing: -1, boxShadow: "0 6px 20px rgba(0,0,0,0.18)" }}>
        {parts.map((p, i) => <span key={i} style={i % 2 ? { color: PINK } : undefined}>{p}</span>)}
      </div>
    </div>
  );
};

// ── 위 패널 공통 틀: 밝은 배경 + 모서리 브래킷 + 번호 라벨 ──
const PINK_C = "#f2457f";
const Panel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  // 상단 배경 = 사용자 지정 핑크 그라데이션 이미지
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#fbe6e8" }}>
    <Img src={staticFile("bg_pink.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "fill", filter: "blur(6px)", transform: "scale(1.03)" }} />
    {children}
  </div>
);
const Head: React.FC<{ num?: string; text?: string }> = ({ num, text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 16, stiffness: 180 } });
  if (!num && !text) return null;
  return (
    <div style={{ position: "absolute", top: G.below ? 22 : 175, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", opacity: sp, transform: `translateY(${interpolate(sp, [0, 1], [-30, 0])}px)` }}>
      {num ? <div style={{ fontFamily: "BookkB", fontSize: 40, color: "white", background: BLUE, padding: "8px 26px 4px", borderRadius: 999, letterSpacing: -1 }}>{num}</div> : null}
      {text ? <div style={{ fontFamily: "Wild", fontSize: 72, color: INK, letterSpacing: -3, marginTop: 14 }}>{text}</div> : null}
    </div>
  );
};
// 레이아웃 모드: "split"(위 그래픽 + 아래 얼굴) / "below"(얼굴 전체 + 자막 아래 그래픽 카드)
const G = { below: false, noSfx: false, calm: false };  // calm: 스티커 흔들림/기울기 없이 반듯하게(2026-12-12)  // noSfx: 효과음 전부 끄고 목소리만(캡컷 보관함 효과음으로 대체, 2026-12-12)
const SfxAudio: React.FC<any> = (p) => (G.noSfx ? null : <Audio {...p} />);
const cen = (): React.CSSProperties => ({ position: "absolute", left: 0, right: 0, top: G.below ? 150 : 360, bottom: G.below ? 20 : 50, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" });

// 1) 툴 이름 → 로고 카드: 3D 플립으로 등장, 이름 크게, 설명 타자
const Tool: React.FC<Scene & { dur: number }> = ({ dur, num, head, name, sub, icon, color, img }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 12, stiffness: 140 } });
  const typed = (sub || "").slice(0, Math.floor(interpolate(frame, [10, 28], [0, (sub || "").length], clamp)));
  const c = color || BLUE;
  return (
    <Panel>
      <Head num={num} text={head} />
      <div style={{ ...cen(), perspective: 1600 }}>
        <div style={{ transform: `rotateY(${interpolate(sp, [0, 1], [-100, 0])}deg) scale(${interpolate(sp, [0, 1], [0.7, 1])})`, opacity: Math.min(1, sp * 2),
          display: "flex", alignItems: "center", gap: 40, background: "white", borderRadius: 48, padding: "48px 64px", boxShadow: "0 30px 70px rgba(120,30,60,0.18)" }}>
          {img ? <Img src={staticFile(img)} style={{ width: 190, height: 190, borderRadius: 44, objectFit: "contain" }} /> :
            <div style={{ width: 190, height: 190, borderRadius: 48, background: c, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 110, color: "white", fontFamily: "Wild" }}>{icon}</div>}
          <div style={{ fontFamily: "Wild", fontSize: name.length > 5 ? 96 : 124, color: INK, letterSpacing: -4 }}>{name}</div>
        </div>
        <div style={{ marginTop: 40, fontFamily: "BookkL", fontSize: 58, color: "#6b4a57", letterSpacing: -1, minHeight: 64 }}>
          {typed}<span style={{ opacity: frame < 34 && frame % 14 < 7 ? 1 : 0, color: BLUE }}>▌</span>
        </div>
      </div>
    </Panel>
  );
};

// 2) 숫자 → 크게 카운트업 (블러→선명)
const Count: React.FC<Scene & { dur: number }> = ({ num, head, n0 = 0, n: to, pre = "", suf = "", label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 11, stiffness: 170 } });
  const n = Math.round(interpolate(frame, [2, 22], [n0, to], { ...clamp, easing: ease }));
  return (
    <Panel>
      <Head num={num} text={head} />
      <div style={cen()}>
        <div style={{ filter: `blur(${interpolate(sp, [0, 1], [16, 0])}px)`, transform: `scale(${interpolate(sp, [0, 1], [0.4, 1])})`,
          fontFamily: "Wild", color: INK, letterSpacing: -6, display: "flex", alignItems: "baseline" }}>
          <span style={{ fontSize: 110 }}>{pre}</span>
          <span style={{ fontSize: 290, color: BLUE }}>{n.toLocaleString()}</span>
          <span style={{ fontSize: 130 }}>{suf}</span>
        </div>
        {label ? <div style={{ fontFamily: "BookkL", fontSize: 50, color: "#6b4a57", letterSpacing: -1, opacity: interpolate(frame, [14, 22], [0, 1], clamp) }}>{label}</div> : null}
      </div>
    </Panel>
  );
};

// 3) 명령어 → 터미널 와이프 + 타이핑
const Type: React.FC<Scene & { dur: number }> = ({ dur, num, head, cmd, out = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const open = interpolate(frame, [0, 10], [0, 50], { ...clamp, easing: ease });
  const tEnd = Math.min(8 + cmd.length * 2, Math.max(14, dur * 0.5));
  const typed = cmd.slice(0, Math.floor(interpolate(frame, [8, tEnd], [0, cmd.length], clamp)));
  return (
    <Panel>
      <Head num={num} text={head} />
      <div style={cen()}>
        <div style={{ width: 900, borderRadius: 26, overflow: "hidden", background: "#16161d", boxShadow: "0 30px 70px rgba(80,10,40,0.35)",
          clipPath: `inset(0 ${50 - open}% 0 ${50 - open}% round 26px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "18px 24px", background: "#24242e" }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}
            <span style={{ marginLeft: 12, color: "#d97757", fontSize: 28, fontFamily: "BookkL" }}>✻ Claude Code</span>
          </div>
          <div style={{ padding: "26px 34px 34px", fontFamily: "Menlo, monospace", minHeight: 220 }}>
            <div style={{ fontSize: cmd.length > 26 ? 38 : 50, color: "white" }}>
              <span style={{ color: "#d97757" }}>❯ </span>{typed}<span style={{ opacity: frame % 16 < 8 ? 1 : 0 }}>▌</span>
            </div>
            {out.map((t: string, i: number) => {
              const st = spring({ frame: frame - tEnd - 4 - i * 6, fps, config: { damping: 12, stiffness: 220 } });
              return <div key={i} style={{ marginTop: 16, fontSize: 34, color: "#cfd3e6", fontFamily: "BookkL", opacity: st, transform: `translateX(${interpolate(st, [0, 1], [30, 0])}px)` }}>
                <span style={{ color: "#3ecf8e" }}>⏺ </span>{t}</div>;
            })}
          </div>
        </div>
      </div>
    </Panel>
  );
};

// 4) 핵심 단어 → 화면 가득 (도장처럼 내려꽂힘)
const Word: React.FC<Scene & { dur: number }> = ({ num, head, text, hl, small, sfx }) => {
  const frame = useCurrentFrame();
  const sc = interpolate(frame, [0, 6, 9, 12], [2.4, 0.94, 1.04, 1], clamp);
  const parts = hl ? text.split(hl) : [text];
  const snd = sfx ? <A at={0} src={sfx} vol={0.3} len={45} /> : null;
  const fs = Math.min(190, Math.floor(940 / Math.max(1, text.length)));
  return (
    <Panel>
      {snd}
      <Head num={num} text={head} />
      <div style={cen()}>
        <div style={{ transform: `scale(${sc})`, opacity: interpolate(frame, [0, 3], [0, 1], clamp), fontFamily: "Wild", fontSize: fs, color: INK, letterSpacing: -6, textAlign: "center", lineHeight: 1.1, padding: "0 50px", whiteSpace: "nowrap" }}>
          {hl ? <>{parts[0]}<span style={{ color: BLUE }}>{hl}</span>{parts.slice(1).join(hl)}</> : text}
        </div>
        {small ? <div style={{ marginTop: 30, fontFamily: "BookkL", fontSize: 50, color: "#6b4a57", letterSpacing: -1, opacity: interpolate(frame, [8, 16], [0, 1], clamp) }}>{small}</div> : null}
      </div>
    </Panel>
  );
};

// 5) 비교 → 나란히 (양옆에서 밀려 들어옴, VS 팝)
const Compare: React.FC<Scene & { dur: number }> = ({ num, head, left, right }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const l = spring({ frame, fps, config: { damping: 14, stiffness: 160 } });
  const r = spring({ frame: frame - 6, fps, config: { damping: 14, stiffness: 160 } });
  const v = spring({ frame: frame - 12, fps, config: { damping: 8, stiffness: 260 } });
  const card = (x: any, good: boolean, sp: number, dir: number) => (
    <div style={{ width: 420, background: good ? "white" : "#f6f7fb", borderRadius: 34, padding: "40px 30px", textAlign: "center",
      border: good ? `6px solid ${BLUE}` : "6px solid #d4d9e6", boxShadow: good ? "0 26px 60px rgba(242,69,127,0.25)" : "none",
      transform: `translateX(${interpolate(sp, [0, 1], [dir * 600, 0])}px)`, opacity: sp }}>
      <div style={{ fontFamily: "BookkL", fontSize: 40, color: good ? BLUE : "#a08791", letterSpacing: -1 }}>{x.k}</div>
      <div style={{ fontFamily: "Wild", fontSize: x.t.length > 6 ? 62 : 80, color: good ? INK : "#a08791", letterSpacing: -3, marginTop: 14,
        textDecoration: good ? "none" : "line-through", textDecorationThickness: 6 }}>{x.t}</div>
      {x.d ? <div style={{ fontFamily: "BookkL", fontSize: 36, color: "#59607a", marginTop: 14, letterSpacing: -1 }}>{x.d}</div> : null}
    </div>
  );
  return (
    <Panel>
      <Head num={num} text={head} />
      <div style={{ ...cen(), flexDirection: "row", gap: 40 }}>
        {card(left, false, l, -1)}
        {card(right, true, r, 1)}
        <div style={{ position: "absolute", left: 490, top: "50%", width: 100, height: 100, marginTop: -50, borderRadius: 50, background: INK, color: "white",
          fontFamily: "BookkB", fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${v})` }}>VS</div>
      </div>
    </Panel>
  );
};

// 6) 목록 → 번호 카드 그리드, 현재 항목만 파랗게 (개수 예고·진행 표시)
const List: React.FC<Scene & { dur: number }> = ({ num, head, items, active = -1, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = items.length;
  const cols = n > 4 ? 3 : 2;
  return (
    <Panel>
      {items.map((_: any, i: number) => <A key={i} at={at ? at[i] : i * 4} src="pop_bubble.wav" vol={0.18} />)}
      {active >= 0 ? <A at={items.length * 4 + 4} src="ding_bell.wav" vol={0.3} len={30} /> : null}
      <Head num={num} text={head} />
      <div style={{ ...cen() }}>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${cols === 3 ? 310 : 440}px)`, gap: 22 }}>
          {items.map((t: string, i: number) => {
            const st0 = at ? at[i] : i * 4;
            const sp = spring({ frame: frame - st0, fps, config: { damping: 10, stiffness: 200 } });
            const on = active === i || active === -2;
            return (
              <div key={i} style={{ background: on ? BLUE : "white", color: on ? "white" : INK, borderRadius: 28, padding: "26px 22px", minHeight: 150,
                boxShadow: "0 16px 40px rgba(120,30,60,0.14)", opacity: frame >= st0 ? sp : 0,
                transform: `translateY(${interpolate(sp, [0, 1], [80, 0])}px) scale(${interpolate(sp, [0, 1], [0.6, 1])})` }}>
                <div style={{ fontFamily: "BookkB", fontSize: 40, color: on ? "#ffd3e2" : BLUE }}>{String(i + 1).padStart(2, "0")}</div>
                <div style={{ fontFamily: "BookkB", fontSize: t.length > 5 ? 42 : 54, letterSpacing: -2, marginTop: 8, whiteSpace: "nowrap" }}>{t}</div>
              </div>
            );
          })}
        </div>
      </div>
    </Panel>
  );
};

// 7) 마무리·단계 → 체크리스트 (줄마다 체크 팝)
const Check: React.FC<Scene & { dur: number }> = ({ num, head, items, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Panel>
      <Head num={num} text={head} />
      <div style={cen()}>
        <div style={{ width: 840, background: "white", borderRadius: 34, padding: "20px 40px", boxShadow: "0 26px 60px rgba(120,30,60,0.16)" }}>
          {items.map((t: string, i: number) => {
            const st0 = at ? at[i] : 4 + i * 7;
            const sp = spring({ frame: frame - st0, fps, config: { damping: 9, stiffness: 240 } });
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 26, padding: "20px 0", borderTop: i ? "2px solid #eef0f6" : "none" }}>
                <div style={{ width: 62, height: 62, borderRadius: 18, border: `5px solid ${BLUE}`, background: frame >= st0 ? BLUE : "white", color: "white",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, flexShrink: 0 }}>
                  <span style={{ transform: `scale(${frame >= st0 ? interpolate(sp, [0, 1], [2.2, 1]) : 0})` }}>✓</span>
                </div>
                <div style={{ fontFamily: "BookkB", fontSize: t.length > 13 ? 44 : 54, color: frame >= st0 ? INK : "#a3a9bd", letterSpacing: -2 }}>{t}</div>
              </div>
            );
          })}
        </div>
      </div>
    </Panel>
  );
};

// 8) 실제 화면(캡처 이미지) → 블러에서 선명해지며 브라우저 창으로
const Shot: React.FC<Scene & { dur: number }> = ({ num, head, img, url, fit, zoom, still }: any) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = still ? 1 : spring({ frame, fps, config: { damping: 15, stiffness: 120 } });
  return (
    <Panel>
      <Head num={num} text={head} />
      <div style={cen()}>
        <div style={{ width: 900, borderRadius: 22, overflow: "hidden", background: "white", boxShadow: "0 30px 70px rgba(80,10,40,0.3)",
          filter: `blur(${interpolate(sp, [0, 1], [18, 0])}px)`, transform: `perspective(1400px) rotateX(${interpolate(sp, [0, 1], [24, 0])}deg) scale(${interpolate(sp, [0, 1], [0.85, 1])})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 18px", background: "#e9ecf3" }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
            <div style={{ marginLeft: 14, flex: 1, background: "white", borderRadius: 10, padding: "6px 16px", fontSize: 22, color: "#59607a", fontFamily: "Menlo, monospace" }}>{url}</div>
          </div>
          {fit ? ( // 2026-12-11: 배너처럼 잘리면 안 되는 이미지는 전체 표시, zoom=[배율, 기준x%, 기준y%] 로 부분 확대
            <div style={{ overflow: "hidden" }}><Img src={staticFile(img)} style={{ width: 900, display: "block", transformOrigin: zoom ? `${zoom[1]}% ${zoom[2]}%` : "50% 50%",
              transform: `scale(${zoom ? interpolate(spring({ frame, fps, config: { damping: 16, stiffness: 110 } }), [0, 1], [still ? zoom[3] || 1 : 1, zoom[0]]) : 1})` }} /></div>
          ) : <Img src={staticFile(img)} style={{ width: 900, height: 520, objectFit: "cover", objectPosition: "top", transform: `translateY(${-interpolate(frame, [0, 120], [0, 40], clamp)}px)` }} />}
        </div>
      </div>
    </Panel>
  );
};

const A: React.FC<{ at: number; src: string; vol: number; len?: number }> = ({ at, src, vol, len = 20 }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={Math.max(2, Math.round(len))} layout="none"><SfxAudio src={staticFile("sfx/" + src)} volume={vol} /></Sequence>
);
const demoSfx = (demo: string, dur: number) => {
  const L: [number, string, number, number?][] = [];
  const mid = Math.min(36, dur * 0.4);
  if (demo === "hyper") { L.push([0, "swipe_sweep.wav", 0.3], [4, "typing_keyboard.wav", 0.22, mid - 4]); [0, 1, 2, 3].forEach((i) => L.push([mid + 6 + i * 4, "pop_bubble.wav", 0.25])); L.push([Math.min(50, dur * 0.6), "click_select.wav", 0.3]); }
  if (demo === "rswap") { L.push([0, "swipe_card.wav", 0.35]); for (let k = 15; k < dur - 4; k += 18) L.push([k, "click_select.wav", 0.18]); }
  if (demo === "rgrid") { for (let k = 0; k < 24; k += 6) L.push([k, "pop_bubble.wav", 0.2]); L.push([2, "count_racing.wav", 0.18, Math.max(20, dur * 0.7) - 2], [Math.max(20, dur * 0.7), "correct_ding.wav", 0.3]); }
  if (demo === "blender") L.push([0, "swipe_scifi.wav", 0.28], [10, "drop_sub_smooth.wav", 0.3, 24], [21, "sparkle.wav", 0.3]);
  if (demo === "manim") L.push([0, "whoosh_air.wav", 0.2, 30], [12, "sparkle.wav", 0.22]);
  if (demo === "algo") L.push([0, "notify_fairy.wav", 0.35, 60]);
  if (demo === "montage") { L.push([0, "typing_keyboard.wav", 0.2, 14]); const per = Math.max(8, (dur - 30) / 5); [0, 1, 2, 3].forEach((i) => L.push([16 + i * per, "click_select.wav", 0.3])); L.push([16 + per * 4, "correct_ding.wav", 0.3]); }
  return L.filter((x) => x[0] < dur).map(([at, src, vol, len], i) => <A key={i} at={at} src={src} vol={vol} len={len} />);
};
// 실제 예시 장면: 위 라벨 + 예시 결과물
const EX2MAP: Record<string, React.FC<any>> = { term: EX2.Term, sitegen: EX2.SiteGen, register: EX2.Register, serp: EX2.Serp, aichat: EX2.AIChat, file: EX2.FileCard, icons: EX2.IconGrid, adlib: EX2.AdLib, ranking: EX2.Ranking, gallery: EX2.Gallery, adage: EX2.AdAge, table: EX2.Table, context: EX2.Context, mod: EX2.ModDemo, db: EX2.DB, devtools: EX2.DevTools, agents: EX2.Agents, styles: EX2.Styles, branch: EX2.Branch, project: EX2.Project, signup: EX2.Signup, multi: EX2.Multi, logo: EX3.Logo, sitebuild: EX3.SiteBuild, deploy: EX3.Deploy, noresult: EX3.NoResult, serpstep: EX3.SerpStep, pagesmeta: EX3.PagesMeta, bubbles: EX3.Bubbles, faq: EX3.FAQ, fileicon: EX3.FileIcon, twosites: EX3.TwoSites, toasts: EX3.Toasts, perms: EX3.Perms, adwall: EX3.AdWall, capture: EX3.Capture, connect: EX3.Connect, approve: EX3.Approve, logorow: EX3.LogoRow, formats: EX3.Formats, tokenbar: EX3.TokenBar, rec: EX3.RecClip };
const Demo: React.FC<Scene & { dur: number }> = (props) => {
  const { dur, num, head, demo } = props;
  const C: React.FC<any> = EXAMPLES[demo] || EX2MAP[demo];
  if (demo === "rec" && (props as any).full) { // 위 절반 전체를 실제 화면으로 채움(창 틀 없음)
    const rate = Math.min(2.5, Math.max(0.6, ((props as any).clipLen || 2.4) / Math.max(0.3, dur / 30)));
    return (
      <Panel>
        <AbsoluteFill><OffthreadVideo src={staticFile((props as any).src)} muted playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></AbsoluteFill>
        <Head num={num} text={head} />
      </Panel>
    );
  }
  return (
    <Panel>
      {demoSfx(demo, dur)}
      <Head num={num} text={head} />
      <div style={{ ...cen(), top: G.below ? 140 : 345, bottom: G.below ? 14 : 40 }}><div style={{ transform: `scale(${props.zoom || 1})` }}><C {...props} dur={dur} /></div></div>
    </Panel>
  );
};

// 외주 장면: 나 ↔ 외주 캐릭터 사이로 돈이 날아가는 애니메이션 (2026-11-28 Tripo 편)
const Money: React.FC<Scene & { dur: number }> = ({ num, head, text, hl, small, dur, mode }: any) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const pop = (d: number) => spring({ frame: frame - d, fps, config: { damping: 11, stiffness: 200 } });
  const L = 250, R = 830, Y = 600;
  const bills = Array.from({ length: 7 }).map((_, i) => {
    const t0 = 6 + i * 5; const p = interpolate(frame, [t0, t0 + 16], [0, 1], clamp);
    if (p <= 0 || p >= 1) return null;
    const back = mode === "both" && i % 3 === 2; // 가끔 되돌아오는 견적서
    const x = back ? R - (R - L) * p : L + (R - L) * p; const y = Y - 40 - Math.sin(p * Math.PI) * 190;
    return <div key={i} style={{ position: "absolute", left: x - 45, top: y - 45, fontSize: 84, transform: `rotate(${(back ? -1 : 1) * p * 360}deg)` }}>{back ? "📄" : (i % 2 ? "💸" : "💰")}</div>;
  });
  const bob = (o: number) => Math.sin((frame + o) / 4) * 8;
  const parts = hl ? String(text).split(hl) : [text];
  const ch = (x: number, emo: string, label: string, d: number, o: number, sweat?: boolean) => (
    <div style={{ position: "absolute", left: x - 110, top: Y - 110 + bob(o), width: 220, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${pop(d)})` }}>
      <div style={{ width: 200, height: 200, borderRadius: 100, background: "white", border: "6px solid " + PINK_C, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 120, boxShadow: "0 18px 40px rgba(120,20,60,0.25)", position: "relative" }}>{emo}
        {sweat ? <div style={{ position: "absolute", right: -8, top: -10, fontSize: 58, opacity: frame % 20 < 14 ? 1 : 0.3 }}>💦</div> : null}</div>
      <div style={{ marginTop: 14, background: PINK_C, color: "white", fontFamily: "BookkB", fontSize: 34, padding: "6px 22px 2px", borderRadius: 999 }}>{label}</div>
    </div>);
  const clock = mode === "both" ? <div style={{ position: "absolute", left: 540 - 60, top: Y + 70, fontSize: 110, transform: `rotate(${Math.sin(frame / 2) * 14}deg) scale(${pop(4)})` }}>⏰</div> : null;
  const tsc = interpolate(frame, [0, 6, 9, 12], [2.2, 0.94, 1.04, 1], clamp);
  return (
    <Panel>
      <Head num={num} text={head} />
      <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", fontFamily: "Wild", fontSize: 110, color: INK, letterSpacing: -4, transform: `scale(${tsc})`, opacity: interpolate(frame, [0, 3], [0, 1], clamp) }}>
        {hl ? <>{parts[0]}<span style={{ color: BLUE }}>{hl}</span>{parts.slice(1).join(hl)}</> : text}</div>
      {ch(L, "🙋‍♀️", "나", 2, 0, mode === "both")}{ch(R, "🧑‍💻", "외주", 5, 7)}
      {bills}{clock}
      {small ? <div style={{ position: "absolute", top: 850, left: 0, right: 0, textAlign: "center", fontFamily: "BookkL", fontSize: 44, color: "#6b4a57" }}>{small}</div> : null}
      <A at={4} src="cash_chaching.wav" vol={0.3} len={30} />
    </Panel>);
};
// 전체화면 실제 녹화(얼굴 없이)
const FullRec: React.FC<any> = ({ src, clipLen = 2.4, dur, head, num }) => {
  const frame = useCurrentFrame();
  const rate = Math.min(2.5, Math.max(0.6, clipLen / Math.max(0.3, dur / 30)));
  const o = interpolate(frame, [0, 4], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: o, background: "black" }}>
      <OffthreadVideo src={staticFile(src)} muted playbackRate={rate} style={{ width: 1080, height: 1920, objectFit: "cover", transform: `scale(${interpolate(frame, [0, 6], [1.06, 1], clamp)})` }} />
      {head ? <div style={{ position: "absolute", top: 1100, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ background: PINK_C, color: "white", fontFamily: "Wild", fontSize: 64, padding: "14px 36px 6px", borderRadius: 18, boxShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>{num ? <span style={{ fontFamily: "BookkB", fontSize: 34, marginRight: 16, verticalAlign: "middle" }}>{num}</span> : null}{head}</div></div> : null}
    </AbsoluteFill>);
};
// 2026-12-12 이미지 장면(참고: 반듯한 사진 + 얇은 흰 테두리 + 아래 작은 캡션). 반복 애니메이션 없음, 한 번 페이드업
const Pic: React.FC<any> = ({ num, head, img, sfx }) => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [0, 6], [0, 1], clamp);
  const ty = interpolate(frame, [0, 8], [28, 0], { ...clamp, easing: ease });
  return (
    <Panel>
      <div style={{ position: "absolute", left: 220, top: 110, width: 640, opacity: op, transform: `translateY(${ty}px)` }}>
        <Img src={staticFile(img)} style={{ width: 640, height: 640, objectFit: "cover", border: "6px solid white", boxShadow: "0 14px 34px rgba(90,30,50,0.18)", display: "block" }} />
        {head ? <div style={{ marginTop: 22, fontFamily: "BookkB", fontSize: 42, color: INK, letterSpacing: -1.5 }}>{num ? <span style={{ color: PINK, marginRight: 14 }}>{num}</span> : null}{head}</div> : null}
      </div>
      {sfx ? <A at={0} src={sfx} vol={0.3} len={30} /> : null}
    </Panel>
  );
};
const SCENES: Record<string, React.FC<any>> = { demo: Demo, pic: Pic, money: Money, tool: Tool, count: Count, type: Type, word: Word, compare: Compare, list: List, check: Check, shot: Shot };

// ── CTA: 얼굴 전체 + 자막 아래 정리본 카드(3D 플립) + 노란 키워드 말풍선 ──
// CTA 1단계: 댓글로 받는 정리본 리스트(3D 플립) → 2단계: 댓글 애니메이션으로 이어짐
const GuideList: React.FC<{ title: string; items: [string, string][]; dur: number; top?: number }> = ({ title, items, dur, top }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 13, stiffness: 120 } });
  const out = interpolate(frame, [dur - 6, dur], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: top ?? SUB_FULL + 84, left: 140, width: 800, perspective: 1400, opacity: out, transform: `scale(${interpolate(out, [0, 1], [0.85, 1])})` }}>
      <div style={{ transformOrigin: "50% 0%", transform: `rotateX(${interpolate(sp, [0, 1], [-95, 0])}deg)`, opacity: Math.min(1, sp * 2) }}>
        <div style={{ background: "white", borderRadius: 26, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,0.45)" }}>
          <div style={{ background: `linear-gradient(135deg,#c2185b,${PINK})`, color: "white", padding: "16px 26px 12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 34, fontFamily: "BookkB", letterSpacing: -1 }}>{title}</span>
            <span style={{ fontSize: 22, fontFamily: "BookkL", background: "rgba(255,255,255,0.22)", padding: "6px 12px", borderRadius: 10 }}>댓글 → DM</span>
          </div>
          <div style={{ padding: "6px 26px 12px" }}>
            {items.map(([t, d], i) => {
              const st = spring({ frame: frame - 8 - i * 7, fps, config: { damping: 12, stiffness: 200 } });
              return (
                <div key={t} style={{ display: "flex", alignItems: "center", gap: 16, padding: "10px 0", borderTop: i ? "1px solid #f4e8ec" : "none", opacity: st, transform: `translateX(${interpolate(st, [0, 1], [50, 0])}px)` }}>
                  <div style={{ width: 46, height: 46, borderRadius: 23, background: PINK, color: "white", fontSize: 26, fontFamily: "BookkB", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div>
                  <div>
                    <div style={{ fontSize: 32, fontFamily: "BookkB", color: "#111", letterSpacing: -1 }}>{t}</div>
                    {d ? <div style={{ fontSize: 23, fontFamily: "BookkL", color: "#7a6670", marginTop: 2 }}>{d}</div> : null}
                  </div>
                  <div style={{ marginLeft: "auto", fontSize: 32, color: PINK, transform: `scale(${interpolate(st, [0, 1], [2, 1])})` }}>✓</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {items.map((_, i) => <Sequence key={i} from={8 + i * 7} durationInFrames={10} layout="none"><SfxAudio src={staticFile("sfx/pop_bubble.wav")} volume={0.25} /></Sequence>)}
    </div>
  );
};
const CommentCTA: React.FC<{ keyword: string; commentAt: number; dur: number; top?: number }> = ({ keyword, commentAt, dur, top }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 14, stiffness: 150 } });
  const tStart = Math.max(6, commentAt - 6), tEnd = tStart + Math.max(8, keyword.length * 4);
  const typed = keyword.slice(0, Math.floor(interpolate(frame, [tStart, tEnd], [0, keyword.length], clamp)));
  const press = tEnd + 5;
  const posted = frame >= press + 3;
  const pb = interpolate(frame, [press, press + 3, press + 7], [1, 0.82, 1], clamp);
  const row = spring({ frame: frame - press - 3, fps, config: { damping: 10, stiffness: 220 } });
  const heart = spring({ frame: frame - press - 14, fps, config: { damping: 7, stiffness: 260 } });
  const dmAt = Math.min(press + 22, dur - 14);
  const dm = spring({ frame: frame - dmAt, fps, config: { damping: 13, stiffness: 170 } });
  return (
    <div style={{ position: "absolute", top: top ?? SUB_FULL + 82, left: 120, width: 840, opacity: Math.min(1, sp * 1.5), transform: `translateY(${interpolate(sp, [0, 1], [top != null ? -120 : 120, 0])}px)` }}>
      <div style={{ background: "white", borderRadius: 30, padding: "18px 26px 20px", boxShadow: "0 24px 60px rgba(0,0,0,0.4)", fontFamily: "ChosunGu", letterSpacing: -1 }}>
        <div style={{ textAlign: "center", fontSize: 26, color: "#111", fontFamily: "BookkB", paddingBottom: 10, borderBottom: "1px solid #eee" }}>댓글</div>
        <div style={{ height: posted ? 84 : 0, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, paddingTop: 14, opacity: row, transform: `translateY(${interpolate(row, [0, 1], [40, 0])}px)` }}>
            <div style={{ width: 54, height: 54, borderRadius: 27, background: "linear-gradient(135deg,#ffb3cf,#f2457f)" }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 22, color: "#888" }}>방금</div>
              <div style={{ fontSize: 34, color: "#111" }}>{keyword}</div>
            </div>
            <div style={{ fontSize: 36, color: BLUE, transform: `scale(${frame >= press + 14 ? interpolate(heart, [0, 1], [2, 1]) : 1})` }}>{frame >= press + 14 ? "♥" : "♡"}</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 14, background: "#f4f4f6", borderRadius: 999, padding: "12px 14px 12px 24px" }}>
          <div style={{ flex: 1, fontSize: 34, color: posted ? "#aaa" : "#111" }}>
            {posted ? "댓글 달기..." : typed || <span style={{ color: "#aaa" }}>댓글 달기...</span>}
            {!posted && frame % 16 < 8 ? <span style={{ color: BLUE }}>|</span> : null}
          </div>
          <div style={{ background: BLUE, color: "white", fontFamily: "BookkB", fontSize: 28, padding: "10px 22px 6px", borderRadius: 999, transform: `scale(${pb})`,
            opacity: typed.length ? 1 : 0.4 }}>게시</div>
        </div>
      </div>
      {Array.from({ length: keyword.length }).map((_, i) => (
        <Sequence key={i} from={Math.round(tStart + (i * (tEnd - tStart)) / keyword.length)} durationInFrames={8} layout="none"><SfxAudio src={staticFile("sfx/click_select.wav")} volume={0.22} /></Sequence>
      ))}
      <Sequence from={press} durationInFrames={10} layout="none"><SfxAudio src={staticFile("click.wav")} volume={0.6} /></Sequence>
      <Sequence from={dmAt} durationInFrames={40} layout="none"><SfxAudio src={staticFile("sfx/correct_notif.wav")} volume={0.4} /></Sequence>
      {frame >= dmAt ? (
        <div style={{ position: "absolute", right: 10, bottom: -78, transform: `translateY(${interpolate(dm, [0, 1], [60, 0])}px) rotate(-2deg)`, opacity: dm }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#fee500", color: "#191600", fontFamily: "ChosunGu", fontSize: 32, letterSpacing: -1,
            padding: "12px 22px", borderRadius: 24, boxShadow: "0 12px 30px rgba(0,0,0,0.35)" }}>📩 정리본 DM 도착!</div>
        </div>
      ) : null}
    </div>
  );
};

// 앱 로고 스티커: 흰 테두리 + 회전 팝 + 살짝 흔들림
const Sticker: React.FC<{ img: string; slot: number; split: boolean; px?: number; py?: number }> = ({ img, slot, split, px, py }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = G.calm ? interpolate(frame, [0, 6], [0.9, 1], clamp) : spring({ frame, fps, config: { damping: 7, stiffness: 240 } });
  const out = interpolate(frame, [32, 42], [1, 0], clamp);
  const fade = G.calm ? Math.min(interpolate(frame, [0, 5], [0, 1], clamp), out) : 1;
  const x = px ?? (split ? 800 - slot * 170 : 720 - slot * 170);  // px/py: 위치 직접 지정(2026-12-12)
  const y = py ?? (split ? 210 : 1050);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: G.calm ? `scale(${s})` : `scale(${s * out}) rotate(${(slot ? 10 : -10) + Math.sin(frame * 0.3) * 3}deg)`, opacity: fade }}>
      <Img src={staticFile(img)} style={{ width: 150, height: 150, borderRadius: 36, background: "white", border: "8px solid white", boxShadow: "0 14px 34px rgba(0,0,0,0.35)", display: "block" }} />
    </div>
  );
};
// 만화식 집중선: 화면 가장자리에서 가운데로 꽂히는 흰 선, 2프레임마다 흔들림
const Burst: React.FC = () => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [0, 2, 14, 22], [0, 1, 1, 0], clamp);
  const seed = Math.floor(frame / 2);
  const rays = Array.from({ length: 64 }, (_, i) => {
    const r = Math.abs(Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453) % 1;
    const a = (i / 64) * Math.PI * 2 + r * 0.05;
    const inner = 470 + r * 220, w = 14 + r * 30;
    const cx = 540, cy = 860;
    const x1 = cx + Math.cos(a) * inner, y1 = cy + Math.sin(a) * inner * 1.45;
    const x2 = cx + Math.cos(a - w / 1500) * 2200, y2 = cy + Math.sin(a - w / 1500) * 3000;
    const x3 = cx + Math.cos(a + w / 1500) * 2200, y3 = cy + Math.sin(a + w / 1500) * 3000;
    return <polygon key={i} points={`${x1},${y1} ${x2},${y2} ${x3},${y3}`} fill="white" opacity={0.75 + r * 0.25} />;
  });
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: op }}>{rays}</svg>;
};
// 키워드 스티커: 머리 위에 도장처럼 찍힘(핑크 그라데이션, 살짝 기울기)
const Kw: React.FC<{ text: string; y: number; dur: number; tilt: number; rect?: boolean }> = ({ text, y, dur, tilt, rect }) => {
  const frame = useCurrentFrame();
  const sc = interpolate(frame, [0, 5, 8, 11], [2.4, 0.92, 1.06, 1], clamp);
  const op = Math.min(interpolate(frame, [0, 2], [0, 1], clamp), interpolate(frame, [dur - 5, dur], [1, 0], clamp));
  return (
    <div style={{ position: "absolute", top: y, width: "100%", display: "flex", justifyContent: "center", opacity: op }}>
      <div style={{ fontFamily: "Wild", fontSize: text.length > 7 ? 84 : 104, color: "white", padding: "14px 44px 6px", letterSpacing: -2,
        background: `linear-gradient(135deg, #ff7aa8, ${PINK} 55%, #c2185b)`, boxShadow: "0 18px 46px rgba(242,69,127,0.55)", border: rect ? "2px solid white" : "6px solid white",
        borderRadius: rect ? 0 : 30, transform: `scale(${sc}) rotate(${rect ? 0 : tilt + Math.sin(frame * 0.25) * 1.2}deg)`, whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};
const Sfx: React.FC<{ at: number; src: string; vol: number; len?: number }> = ({ at, src, vol, len = 0.6 }) => (
  <Sequence from={Math.max(0, f(at))} durationInFrames={f(len)}><SfxAudio src={staticFile(src)} volume={vol} /></Sequence>
);

export const Reel: React.FC<{ ep: string; data: EpData; hideFullHead?: boolean; subScale?: number; splitFill?: boolean; ctaTop?: number; noSfx?: boolean; calm?: boolean }> = ({ ep, data, hideFullHead, subScale = 1, splitFill, ctaTop, noSfx, calm }) => {
  G.noSfx = !!noSfx; G.calm = !!calm;  // ctaTop: 마지막 CTA(리스트+댓글)를 화면 위쪽 y 에 /  // hideFullHead: 전체화면 핑크 머리 라벨 빼고 렌더(캡컷에서 텍스트로 얹을 때, 2026-12-12)
  useFonts();
  const frame = useCurrentFrame();
  const bl = blocks(data.scenes);
  G.below = (data as any).layout === "below";
  const sa = G.below ? 0 : splitAmt(frame, bl);
  const ba = G.below ? splitAmt(frame, bl) : 0; // 자막 아래 카드 등장 정도
  // 카메라: 오프닝 줌인 리빌 + 훅 문장마다 점프 줌
  let scale = interpolate(frame, [0, 12], [1.4, 1.0], { ...clamp, easing: ease });
  let blur = 0; // 2026-10-16: 초반 흐림 효과 제거 (사용자 요청)
  const ES = [1.14, 1.0, 1.18, 1.0, 1.1];
  if (frame >= 12) {
    let prev = 1.0;
    data.early.forEach((t, i) => {
      const d = frame - f(t);
      if (d < 0) return;
      const k = interpolate(d, [0, 3, 6], [0, 1.12, 1], clamp);
      scale = prev + (ES[i % ES.length] - prev) * k;
      prev = ES[i % ES.length];
    });
    const endE = data.early.length ? f(data.early[data.early.length - 1]) + 45 : 0;
    if (frame >= endE) { scale = interpolate(frame - endE, [0, 8], [prev, 1.0], clamp); blur = 0; }
  }
  if ((data as any).noZoom) scale = 1; // 원본 비율 유지(줌 없음) 옵션
  for (const p of ((data as any).punch || [])) { // 2026-12-12 펀치 줌: 단어 시작에 확 당겼다가 유지 후 복귀
    const d0 = frame - f(p.a), d1 = f(p.b) - f(p.a);
    if (d0 >= 0 && d0 < d1 + 6) scale *= interpolate(d0, [0, 3, 5, d1, d1 + 6], [1, p.k + 0.04, p.k, p.k, 1], clamp);
  }
  scale = scale * (1 - sa) + 1 * sa; // 분할 화면에선 줌 없음
  // 분할 화면: 얼굴 영상을 0.82배로 줄여 아래 절반에(머리 위 = 990px), 양옆 빈 곳은 같은 영상 블러로 채움
  const FS = splitFill ? 1 : 0.82;  // splitFill: 아래 얼굴 영상 좌우 블러 없이 꽉 채움(2026-12-12 트리포)
  const vs = 1 - (1 - FS) * sa;
  const ty = (990 - data.faceTop * FS) * sa;
  const cur = data.scenes.find((s) => frame >= f(s.a) && frame < f(s.b));
  const sub = data.subs.find((s) => frame >= f(s.a) && frame < f(s.b));
  const subY = sa > 0.5 ? SPLIT : SUB_FULL;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {sa > 0 ? (
        <AbsoluteFill style={{ transform: `translateY(${ty}px) scale(1.15)`, filter: "blur(30px) brightness(0.8)", opacity: sa }}>
          <OffthreadVideo src={staticFile(`${ep}/base.mp4`)} muted style={{ width: 1080, height: 1920 }} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ transform: `translateY(${ty}px) scale(${vs})`, transformOrigin: "50% 0%" }}>
        <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: "50% 32%", filter: blur > 0.2 ? `blur(${blur}px)` : undefined }}>
          <OffthreadVideo src={staticFile(`${ep}/base.mp4`)} style={{ width: 1080, height: 1920 }} />
        </AbsoluteFill>
      </AbsoluteFill>
      {/* 위 패널: 위에서 내려오며 열림 */}
      {G.below && ba > 0 ? (
        <div style={{ position: "absolute", left: 40, top: SUB_FULL + 64, width: 1000, height: 520, transform: `scale(${interpolate(ba, [0, 1], [0.7, 1])})`, transformOrigin: "50% 0%",
          opacity: ba, borderRadius: 44, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.45)", border: "8px solid white", boxSizing: "border-box" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1000 / BS, height: 520 / BS, transform: `scale(${BS})`, transformOrigin: "0 0" }}>
            {data.scenes.map((s, i) => {
              const C = SCENES[s.type];
              const dur = Math.max(1, f(s.b) - f(s.a));
              return <Sequence key={i} from={f(s.a)} durationInFrames={dur + (i + 1 < data.scenes.length && data.scenes[i + 1].a - s.b < 0.4 ? 0 : 10)} layout="none">
                <div style={{ position: "absolute", inset: 0 }}><C {...s} dur={dur} />{s.sfx0 ? <A at={0} src={s.sfx0} vol={s.sfx0v || 0.3} len={20} /> : null}</div>
              </Sequence>;
            })}
            {!cur ? <div style={{ position: "absolute", inset: 0, zIndex: -1 }}><Panel>{null}</Panel></div> : null}
          </div>
        </div>
      ) : null}
      {sa > 0 ? (
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: SPLIT, transform: `translateY(${-(1 - sa) * SPLIT}px)`, overflow: "hidden",
          boxShadow: "0 10px 40px rgba(0,0,0,0.25)" }}>
          {data.scenes.map((s, i) => {
            const C = SCENES[s.type];
            const dur = Math.max(1, f(s.b) - f(s.a));
            return <Sequence key={i} from={f(s.a)} durationInFrames={dur + (i + 1 < data.scenes.length && data.scenes[i + 1].a - s.b < 0.4 ? 0 : 10)} layout="none">
              <div style={{ position: "absolute", inset: 0 }}><C {...s} dur={dur} />{s.sfx0 ? <A at={0} src={s.sfx0} vol={s.sfx0v || 0.3} len={20} /> : null}</div>
            </Sequence>;
          })}
          {/* 장면 사이 아무것도 없을 때 빈 패널 */}
          {!cur ? <div style={{ position: "absolute", inset: 0, zIndex: -1 }}><Panel>{null}</Panel></div> : null}
        </div>
      ) : null}
      {((data as any).fulls || []).map((x: any, i: number) => { const dur = Math.max(1, f(x.b) - f(x.a)); return (
        <Sequence key={"fr" + i} from={f(x.a)} durationInFrames={dur}><FullRec {...x} head={hideFullHead ? undefined : x.head} num={hideFullHead ? undefined : x.num} dur={dur} />{x.sfx0 ? <A at={0} src={x.sfx0} vol={0.3} len={20} /> : null}</Sequence>); })}
      {data.ad && frame < f(3) ? (
        <div style={{ position: "absolute", top: 70, left: 50, background: "rgba(0,0,0,0.55)", color: "white", fontFamily: "ChosunGu", fontSize: 34, padding: "8px 18px", borderRadius: 10 }}>{data.ad}</div>
      ) : null}
      <Sequence from={f(data.cta.a)} durationInFrames={f(data.cta.b) - f(data.cta.a) + 15}>
        {data.cta.items && data.cta.items.length ? (() => {
          const swap = (data.cta as any).swap ? f((data.cta as any).swap) - f(data.cta.a) : Math.max(20, f(data.cta.at) - f(data.cta.a) - 12); // 리스트 → 댓글로 넘어가는 시점(swap 지정 시 그 시각)
          return <>
            <Sequence durationInFrames={swap}><GuideList title={data.cta.title} items={data.cta.items} dur={swap} top={ctaTop} /></Sequence>
            <Sequence from={swap}><CommentCTA keyword={data.cta.keyword} commentAt={f(data.cta.at) - f(data.cta.a) - swap} dur={f(data.cta.b) - f(data.cta.a) + 15 - swap} top={ctaTop ?? ((data.cta as any).above ? Math.max(200, data.faceTop - 380) : undefined)} /></Sequence>
          </>;
        })() : <CommentCTA keyword={data.cta.keyword} commentAt={f(data.cta.at) - f(data.cta.a)} dur={f(data.cta.b) - f(data.cta.a) + 15} top={ctaTop ?? ((data.cta as any).above ? Math.max(200, data.faceTop - 380) : undefined)} />}
      </Sequence>
      {(data.stickers || []).map((k: any, i: number) => (
        <Sequence key={"k" + i} from={f(k.at)} durationInFrames={f(1.4)}><Sticker img={k.img} slot={k.slot || 0} px={k.x} py={k.y} split={!G.below && (splitAmt(f(k.at), bl) > 0.5 || !!data.scenes.find((s) => k.at >= s.a - 0.1 && k.at < s.b))} /></Sequence>
      ))}
      {(data.burst || []).map((t: number, i: number) => <Sequence key={"bu" + i} from={f(t)} durationInFrames={24}><Burst /></Sequence>)}
      {(data.kw || []).map((k: any, i: number) => (
        <Sequence key={"kw" + i} from={f(k.a)} durationInFrames={Math.max(8, f(k.b) - f(k.a))}><Kw text={k.t} y={(data as any).kwStyle === "rect_below" ? SUB_FULL + 70 : Math.max(250, data.faceTop - 60)} rect={(data as any).kwStyle === "rect_below"} dur={Math.max(8, f(k.b) - f(k.a))} tilt={i % 2 ? 3 : -4} /></Sequence>
      ))}
      {sub ? <SubBox text={sub.t} y={subY} k={subScale} /> : null}
      <Sfx at={0} src="whoosh.wav" vol={0.15} />
      {data.sent.map((t, i) => <Sfx key={"s" + i} at={t} src="click.wav" vol={0.3} len={0.3} />)}
      {data.early.map((t, i) => <Sfx key={"w" + i} at={t} src="whoosh.wav" vol={0.06} len={0.4} />)}
      {data.sfx.map((x, i) => <Sfx key={"x" + i} {...x} />)}
      {(data.burst || []).map((t: number, i: number) => <Sfx key={"bs" + i} at={t} src="sfx/whoosh_short.wav" vol={0.3} len={0.5} />)}
      {(data.kw || []).map((k: any, i: number) => <Sfx key={"kws" + i} at={k.a} src="sfx/pop_soap.wav" vol={0.35} len={0.5} />)}
      {(data.stickers || []).map((k: any, i: number) => <Sfx key={"ks" + i} at={k.at} src={k.sfx || "sfx/qping.wav"} vol={0.35} />)}
    </AbsoluteFill>
  );
};
