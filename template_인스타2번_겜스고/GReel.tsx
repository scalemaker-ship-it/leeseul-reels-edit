// 겜스고 편(2026-12-12) 전용 화면 v4. 사용자 지정 디자인:
// - 디자인 요소: 맥/iOS UI 스티커(회색 제목줄 창, 토글, 알약 버튼, 알림 배너, 화살표 커서), 텍스트 선택 하이라이트(양끝 핸들)
// - 선 굵기: 1px 진회색 얇은 선 + 둥근 모서리 + 카드 뒤 부드러운 글로우
// - 상단 타이틀(영상 내내 고정): "AI구독료 반값? / 겜스고!" 페이퍼로지, 네온 보라 #8A00C4, 자간 -1
// - 배경 핑크보라 그라데이션, 말자막 = 기존 이슬 자막(조선굴림체 흰 박스)
// 이전 참고 릴스 모방 버전은 GReel_v3ref.tsx.bak (사용자 "너무 따라한 것 같다" → 폐기)
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender,
  interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
// 2026-12-12 사용자: 내 컬러 = 네온퍼플(#8A00C4, 색상각 282°) → 배경도 같은 색상각의 밝은 톤 그라데이션(핑크 제거)
const BG = "linear-gradient(165deg, #f6e8ff 0%, #e6c4ff 48%, #cf97f5 100%)";
const NEON = "#8a00c4", INK = "#1d1d1f", LINE = "#3a3a3c", GRAY = "#8e8e93", SOFT = "#f2f2f4";
const NEON_A = (a: number) => `rgba(138,0,196,${a})`;
const CARD_TOP = 470, SPLIT_CARD_BOTTOM = 872, SPLIT_SUB = 942, FACE_TOP_Y = 1012;
// 화면 장면(panel): 9:16 영상(940×1671) + 제목줄 56 = 창 940×1727, 좌우 70 / 위아래 약 96 여백. 타이틀·자막은 영상 위에
const PANEL_L = 70, PANEL_R = 1010, PANEL_TOP = 96, PANEL_CARD_BOTTOM = 96 + 56 + 1672 + 2, PANEL_SUB = 960,  // 2026-12-12 사용자: 풀화면 장면 자막도 중앙쪽
  FULL_SUB = 1300;
const L = 44, R = 1036;

const useFonts = () => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    const fs = [
      ["PB", "fonts/Pretendard-Black.ttf"], ["PX", "fonts/Pretendard-ExtraBold.ttf"], ["PBo", "fonts/Pretendard-Bold.ttf"],
      ["PS", "fonts/Pretendard-SemiBold.ttf"], ["PM", "fonts/Pretendard-Medium.ttf"], ["ChosunGu", "ChosunGu.ttf"],
      ["PaperS", "fonts/Paperlogy-6SemiBold.ttf"], ["ChosunKg", "fonts/ChosunKg.ttf"], ["PaperX", "fonts/Paperlogy-8ExtraBold.ttf"], ["PaperB", "fonts/Paperlogy-9Black.ttf"],
    ].map(([n, p]) => new FontFace(n, `url(${staticFile(p)})`));
    Promise.all(fs.map((x) => x.load())).then((ls) => { ls.forEach((l) => document.fonts.add(l)); continueRender(h); });
  }, [h]);
};
const sp = (frame: number, d: number, fps: number, st = 180, dm = 14) => spring({ frame: frame - d, fps, config: { damping: dm, stiffness: st } });
const cen: React.CSSProperties = { position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" };
const Rich: React.FC<{ t: string; c?: string }> = ({ t, c = NEON }) => (
  <>{t.split("*").map((p, i) => <span key={i} style={i % 2 ? { color: c } : undefined}>{p}</span>)}</>
);

// ── 상단 고정 타이틀 ──
const Title: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const a = sp(frame, 0, fps, 160), b = sp(frame, 5, fps, 170, 11);
  const glow = "0 0 26px rgba(255,255,255,0.55), 0 2px 0 rgba(255,255,255,0.35)";
  return (
    <div style={{ position: "absolute", top: 188, left: 0, right: 0, textAlign: "center", color: NEON, letterSpacing: -1, lineHeight: 1, textShadow: glow }}>
      <div style={{ fontFamily: "PaperX", fontSize: 66, opacity: a, transform: `translateY(${(1 - a) * -20}px)` }}>AI구독료 반값?</div>
      <div style={{ fontFamily: "PaperB", fontSize: 150, marginTop: 6, transform: `scale(${interpolate(b, [0, 1], [1.25, 1])})`, opacity: Math.min(1, b * 1.5) }}>겜스고!</div>
    </div>
  );
};

// 얼굴 전체 장면 타이틀: 트리포 편 훅 키워드 스티커 방식(자막 바로 아래, 직사각형, 얇은 흰 테두리, 도장처럼 찍힘)
const Stamp: React.FC<{ s0: number }> = ({ s0 }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = spring({ frame: frame - s0, fps, config: { damping: 11, stiffness: 260 } });
  return (
    <div style={{ position: "absolute", top: FULL_SUB + 62, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ background: NEON, color: "white", border: "2px solid white", fontFamily: "PaperB", fontSize: 58, letterSpacing: -1, padding: "10px 26px 4px",
        boxShadow: "0 8px 22px rgba(0,0,0,0.25)", transform: `scale(${interpolate(p, [0, 1], [1.5, 1])})`, opacity: Math.min(1, p * 2) }}>AI구독료 반값? 겜스고!</div>
    </div>
  );
};

// 얼굴 전체 장면(가운데 빈 때) 큰 타이틀: 트리포 편 캡컷 타이틀 방식(조선굵은고딕, 자간 -1, 윗줄 흰색 + 아랫줄 포인트색, 왼쪽 앱 아이콘)
const BigTitle: React.FC<{ s0: number }> = ({ s0 }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const a = spring({ frame: frame - s0, fps, config: { damping: 14, stiffness: 220 } });
  const b = spring({ frame: frame - s0 - 3, fps, config: { damping: 11, stiffness: 240 } });
  const sh = "0 4px 14px rgba(0,0,0,0.45)";
  return (
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, fontFamily: "ChosunKg", letterSpacing: -1, lineHeight: 1 }}>
      <div style={{ textAlign: "center", color: "white", fontSize: 128, textShadow: sh, opacity: a, transform: `translateY(${(1 - a) * -24}px)` }}>AI구독료 반값?</div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 34, marginTop: 26 }}>
        <div style={{ width: 210, height: 210, borderRadius: 50, background: "white", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
          transform: `scale(${b}) rotate(${(1 - b) * -14}deg)` }}><Img src={staticFile("logo/gamsgo.png")} style={{ width: 160, height: 160, borderRadius: 30 }} /></div>
        <div style={{ color: NEON, fontSize: 176, textShadow: "0 0 3px white, 0 0 18px rgba(255,255,255,0.9), 0 4px 14px rgba(0,0,0,0.35)", transform: `scale(${interpolate(b, [0, 1], [1.2, 1])})`, opacity: Math.min(1, b * 1.5) }}>겜스고!</div>
      </div>
    </div>
  );
};

// ── 말자막: 기존 이슬 스타일 ──
const Sub: React.FC<{ t: string; y: number }> = ({ t, y }) => {
  const plain = t.replace(/\*/g, "");
  const size = plain.length > 15 ? Math.max(46, 64 - (plain.length - 15) * 2.6) : 64;
  return (
    <div style={{ position: "absolute", top: y, width: "100%", display: "flex", justifyContent: "center", transform: "translateY(-50%)" }}>
      <div style={{ background: "white", color: "#111", fontFamily: "ChosunGu", fontSize: size, padding: "16px 28px 14px", whiteSpace: "nowrap", letterSpacing: -1, boxShadow: "0 6px 20px rgba(0,0,0,0.18)" }}>
        <Rich t={t} />
      </div>
    </div>
  );
};

// ── 텍스트 선택 하이라이트(반투명 칠 + 양끝 세로선 + 동그라미 핸들) ──
export const Hl: React.FC<{ x: number | string; y: number | string; w: number | string; h: number | string; p: number }> = ({ x, y, w, h, p }) => {
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${p * 100}%`, background: NEON_A(0.2) }} />
      <div style={{ position: "absolute", left: -1.5, top: 0, bottom: 0, width: 3, background: NEON }} />
      <div style={{ position: "absolute", left: -10, top: -18, width: 20, height: 20, borderRadius: 10, background: NEON }} />
      {p > 0.95 ? <>
        <div style={{ position: "absolute", right: -1.5, top: 0, bottom: 0, width: 3, background: NEON }} />
        <div style={{ position: "absolute", right: -10, bottom: -18, width: 20, height: 20, borderRadius: 10, background: NEON }} />
      </> : null}
    </div>
  );
};

// 화살표 커서(흰 테두리 검정)
const Cursor: React.FC<{ x: number; y: number; press?: number }> = ({ x, y, press = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, width: 62, height: 62, transform: `scale(${1 - press * 0.15})`, filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.25))" }} viewBox="0 0 24 24">
    <path d="M3 2 L20 11 L12.5 13 L9 21 Z" fill="#111" stroke="white" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

// iOS 토글
const Toggle: React.FC<{ on: number }> = ({ on }) => (
  <div style={{ width: 118, height: 70, borderRadius: 35, background: on > 0.5 ? "#34c759" : "#d1d1d6", border: `1px solid ${LINE}`, position: "relative", flex: "none" }}>
    <div style={{ position: "absolute", top: 5, left: interpolate(on, [0, 1], [5, 53]), width: 58, height: 58, borderRadius: 29, background: "white", boxShadow: "0 3px 8px rgba(0,0,0,0.25)" }} />
  </div>
);

// ── 맥 창 카드 ──
const Win: React.FC<{ top: number; bottom: number; left?: number; right2?: number; title?: string; right?: string; children: React.ReactNode }> = ({ top, bottom, left = L, right2 = R, title, right, children }) => {
  // 2026-12-12 사용자: 장면마다 창이 다시 뜨는 애니메이션 제외(창은 고정, 안의 내용만 바뀜)
  return (
    <>
      <div style={{ position: "absolute", left: 140, right: 140, top: bottom - 160, height: 320, borderRadius: "50%", background: NEON_A(0.35), filter: "blur(70px)" }} />
      <div style={{ position: "absolute", left, top, width: right2 - left, height: bottom - top, background: "white", border: `1px solid ${LINE}`, borderRadius: 24, overflow: "hidden",
        boxShadow: "0 18px 50px rgba(110,30,150,0.18)", display: "flex", flexDirection: "column" }}>
        <div style={{ height: 56, flex: "none", display: "flex", alignItems: "center", padding: "0 22px", background: SOFT, borderBottom: "1px solid #d6d6da", position: "relative" }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ width: 17, height: 17, borderRadius: 9, background: "#c7c7cc", marginRight: 9 }} />)}
          <div style={{ position: "absolute", left: 0, right: 0, textAlign: "center", fontFamily: "PBo", fontSize: 28, color: INK, letterSpacing: -0.5 }}>{title ? <Rich t={title} /> : null}</div>
          <div style={{ marginLeft: "auto", fontFamily: "PM", fontSize: 22, color: GRAY, zIndex: 1 }}>{right}</div>
        </div>
        <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>{children}</div>
      </div>
    </>
  );
};

// ── 창 내용 ──
const Clip: React.FC<any> = ({ src, clipLen = 3, start = 0, dur, icon }) => {  // 2026-12-12 사용자: 영상 위 형광펜 표시 뺌, 가격 말할 때 앱 아이콘
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const ip = sp(frame, 3, fps, 240, 10);
  const rate = Math.min(2.5, Math.max(0.6, clipLen / Math.max(0.3, dur / FPS)));
  return (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile(src)} muted playbackRate={rate} startFrom={Math.round(start * FPS)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      {icon ? <div style={{ position: "absolute", right: 34, top: 34, width: 190, height: 190, borderRadius: 46, background: "white", border: `1px solid ${LINE}`, display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: `0 14px 34px rgba(0,0,0,0.25), 0 0 40px ${NEON_A(0.35)}`, transform: `scale(${ip}) rotate(${(1 - ip) * 16 + 4}deg)` }}><Img src={staticFile(icon)} style={{ width: 128, height: 128 }} /></div> : null}
    </AbsoluteFill>
  );
};

const Bill: React.FC<any> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const rows: [string, string][] = [["logo/chatgpt.png", "챗GPT Plus"], ["logo/claude.png", "Claude Pro"], ["logo/gemini.png", "Gemini Pro"]];
  const tAt = Math.round(dur * 0.42);
  return (
    <div style={{ position: "absolute", inset: "16px 48px" }}>
      {rows.map(([img, n], i) => {
        const p = sp(frame, 2 + i * 4, fps, 220);
        return <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, height: 68, borderBottom: "1px solid #e2e2e6", opacity: p, transform: `translateX(${(1 - p) * 40}px)` }}>
          <Img src={staticFile(img)} style={{ width: 44, height: 44, borderRadius: 11 }} />
          <span style={{ flex: 1, fontFamily: "PBo", fontSize: 34, color: INK }}>{n}</span>
          <span style={{ fontFamily: "PX", fontSize: 36, color: INK }}>29,000원</span><span style={{ fontFamily: "PM", fontSize: 24, color: GRAY, marginLeft: 6 }}>/월</span>
        </div>;
      })}
      <div style={{ position: "relative", display: "flex", alignItems: "center", marginTop: 16, height: 76, opacity: interpolate(frame, [tAt, tAt + 4], [0, 1], clamp) }}>
        <Hl x={-12} y={0} w="calc(100% + 24px)" h={76} p={interpolate(frame, [tAt + 2, tAt + 10], [0, 1], clamp)} />
        <span style={{ flex: 1, fontFamily: "PX", fontSize: 36, color: INK, paddingLeft: 8 }}>합계</span>
        <span style={{ fontFamily: "PB", fontSize: 60, color: NEON, letterSpacing: -2 }}>87,000원</span><span style={{ fontFamily: "PM", fontSize: 26, color: GRAY, margin: "0 8px 0 6px" }}>/월</span>
      </div>
    </div>
  );
};

const Logos: React.FC<any> = ({ imgs, names }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <div style={{ ...cen, flexDirection: "row", gap: 64 }}>
      {imgs.map((im: string, i: number) => {
        const p = sp(frame, 2 + i * 6, fps, 220, 11);
        const on = interpolate(frame, [12 + i * 6, 17 + i * 6], [0, 1], clamp);
        return <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, transform: `scale(${p}) rotate(${(i - 1) * 3 * (1 - p)}deg)` }}>
          <div style={{ width: 140, height: 140, borderRadius: 34, border: `1px solid ${LINE}`, background: "white", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 24px rgba(0,0,0,0.12)" }}>
            <Img src={staticFile(im)} style={{ width: 92, height: 92 }} />
          </div>
          <div style={{ fontFamily: "PX", fontSize: 32, color: INK }}>{names[i]}</div>
          <Toggle on={on} />
        </div>;
      })}
    </div>
  );
};

const Bars: React.FC<any> = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const a = interpolate(frame, [2, 14], [0, 1], clamp), b = interpolate(frame, [10, 24], [0, 0.36], clamp);
  const big = sp(frame, 20, fps, 200, 11);
  const row = (lab: string, val: string, w: number, c: string) => (
    <div style={{ marginBottom: 22 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "PX", fontSize: 32, color: INK, marginBottom: 8 }}><span>{lab}</span><span style={{ color: c === NEON ? NEON : INK }}>{val}</span></div>
      <div style={{ height: 38, borderRadius: 19, border: `1px solid ${LINE}`, background: SOFT, overflow: "hidden" }}><div style={{ width: `${w * 100}%`, height: "100%", borderRadius: 19, background: c }} /></div>
    </div>);
  return (
    <div style={{ position: "absolute", inset: "24px 64px" }}>
      {row("정가 3개 합계", "87,000원", a, "#b9b9c0")}
      {row("겜스고", "약 3만원대", b, NEON)}
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <div style={{ fontFamily: "PaperB", fontSize: 54, color: "white", background: NEON, borderRadius: 999, padding: "8px 30px 4px", letterSpacing: -1, boxShadow: `0 0 34px ${NEON_A(0.55)}`,
          transform: `scale(${big})` }}>반값 이상 절약</div>
      </div>
    </div>
  );
};

const Price: React.FC<any> = ({ was, now, img, app }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const strike = interpolate(frame, [3, 10], [0, 1], clamp);
  const n = sp(frame, 6, fps, 200, 12);
  const ip = sp(frame, 0, fps, 240, 11);
  return (
    <div style={{ ...cen, gap: 14 }}>
    {img ? <div style={{ display: "flex", alignItems: "center", gap: 16, transform: `scale(${ip})` }}>
      <div style={{ width: 86, height: 86, borderRadius: 22, background: "white", border: `1px solid ${LINE}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 20px rgba(0,0,0,0.14)" }}>
        <Img src={staticFile(img)} style={{ width: 60, height: 60 }} /></div>
      <span style={{ fontFamily: "PX", fontSize: 40, color: INK, letterSpacing: -1 }}>{app}</span>
    </div> : null}
    <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 30 }}>
      <div style={{ position: "relative", border: `1px solid ${LINE}`, borderRadius: 999, padding: "12px 28px 8px", background: SOFT }}>
        <div style={{ fontFamily: "PS", fontSize: 24, color: GRAY, textAlign: "center" }}>정가</div>
        <div style={{ position: "relative", fontFamily: "PX", fontSize: 54, color: "#9a9aa2", letterSpacing: -1 }}>{was}
          <div style={{ position: "absolute", left: -4, top: "50%", height: 5, width: `${strike * 104}%`, background: NEON, borderRadius: 3 }} /></div>
      </div>
      <svg width="54" height="40" viewBox="0 0 54 40" style={{ opacity: n }}><path d="M2 20 H46 M32 6 L48 20 L32 34" stroke={LINE} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <div style={{ position: "relative", padding: "6px 14px", opacity: Math.min(1, n * 1.5), transform: `scale(${interpolate(n, [0, 1], [1.2, 1])})`, transformOrigin: "0% 50%" }}>
        <Hl x={0} y={18} w="100%" h="78%" p={interpolate(frame, [10, 18], [0, 1], clamp)} />
        <div style={{ fontFamily: "PX", fontSize: 28, color: NEON, paddingLeft: 6 }}>겜스고</div>
        <div style={{ fontFamily: "PaperB", fontSize: now.length > 6 ? 84 : 100, color: NEON, letterSpacing: -1, lineHeight: 1.05 }}>{now}</div>
      </div>
    </div>
    </div>
  );
};

const Logo1: React.FC<any> = ({ img, name, badge, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = sp(frame, 1, fps, 200, 11), b = sp(frame, 10, fps, 240);
  const cx = interpolate(frame, [8, 22], [820, 470], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const cy = interpolate(frame, [8, 22], [300, 215], clamp);
  const press = interpolate(frame, [22, 25, 28], [0, 1, 0], clamp);
  return (
    <AbsoluteFill>
      <div style={{ ...cen, flexDirection: "row", gap: 40 }}>
        <div style={{ width: 170, height: 170, borderRadius: 40, border: `1px solid ${LINE}`, background: "white", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 12px 28px rgba(0,0,0,0.12)", transform: `scale(${p}) rotate(${(1 - p) * -20}deg)` }}>
          <Img src={staticFile(img)} style={{ width: 118, height: 118 }} /></div>
        <div>
          <div style={{ fontFamily: "PaperB", fontSize: 88, color: INK, letterSpacing: -1 }}>{name}</div>
          <div style={{ display: "inline-block", marginTop: 8, border: `1px solid ${LINE}`, background: frame > 24 ? NEON : "#efe3f7", color: frame > 24 ? "white" : NEON, fontFamily: "PX", fontSize: 34,
            padding: "8px 26px 6px", borderRadius: 999, boxShadow: `0 0 36px ${NEON_A(0.45)}`, transform: `scale(${b})`, transformOrigin: "0 50%" }}>{badge}</div>
        </div>
      </div>
      {frame > 8 && frame < dur ? <Cursor x={cx} y={cy} press={press} /> : null}
    </AbsoluteFill>
  );
};

const Account: React.FC<any> = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = sp(frame, 1, fps), on = interpolate(frame, [8, 13], [0, 1], clamp);
  return (
    <div style={{ ...cen, opacity: p }}>
      <div style={{ display: "flex", alignItems: "center", gap: 26, width: 800, background: "#b8b8be", borderRadius: 999, padding: "16px 22px 16px 30px", border: `1px solid ${LINE}` }}>
        <svg width="54" height="54" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.2" fill="white" /><path d="M3.5 21 C4.5 15.5 19.5 15.5 20.5 21 Z" fill="white" /></svg>
        <div style={{ flex: 1, color: "white" }}>
          <div style={{ fontFamily: "PX", fontSize: 46, letterSpacing: -1 }}>본인 계정</div>
          <div style={{ fontFamily: "PM", fontSize: 26, opacity: 0.9 }}>그대로 로그인해서 사용</div>
        </div>
        <Toggle on={on} />
      </div>
    </div>
  );
};

const NoX: React.FC<any> = ({ items, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <div style={{ ...cen, gap: 22 }}>
      {items.map((t: string, i: number) => {
        const at = i === 0 ? 8 : Math.round(dur * 0.55);
        const appear = sp(frame, i === 0 ? 0 : at - 8, fps, 220);
        const off = interpolate(frame, [at, at + 5], [1, 0], clamp);
        return <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, width: 760, background: "white", border: `1px solid ${LINE}`, borderRadius: 22, padding: "14px 22px 14px 32px",
          opacity: appear, transform: `translateY(${(1 - appear) * 30}px)` }}>
          <div style={{ flex: 1, fontFamily: "PaperB", fontSize: 62, color: off < 0.5 ? "#a0a0a8" : INK, letterSpacing: -1, textDecoration: off < 0.5 ? `line-through ${NEON} 5px` : "none" }}>{t}</div>
          <div style={{ fontFamily: "PX", fontSize: 30, color: NEON, opacity: 1 - off }}>필요 없음</div>
          <Toggle on={off} />
        </div>;
      })}
    </div>
  );
};

const Comment: React.FC<any> = ({ keyword, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const t0 = 5, t1 = t0 + keyword.length * 5;
  const typed = keyword.slice(0, Math.floor(interpolate(frame, [t0, t1], [0, keyword.length], clamp)));
  const click = Math.min(t1 + 8, dur - 10);
  const posted = frame >= click + 2;
  const cx = interpolate(frame, [t1 - 4, click], [560, 860], clamp), cy = interpolate(frame, [t1 - 4, click], [300, 196], clamp);
  const press = interpolate(frame, [click - 2, click, click + 3], [0, 1, 0], clamp);
  const bub = sp(frame, click + 2, fps, 220, 12);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 60, right: 60, top: 30 }}>
        <div style={{ fontFamily: "PaperB", fontSize: 54, color: INK, letterSpacing: -1 }}>댓글에 <span style={{ color: NEON }}>'{keyword}'</span></div>
        {posted ? <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 14, transform: `scale(${bub})`, transformOrigin: "0 50%" }}>
          <div style={{ width: 52, height: 52, borderRadius: 26, background: "linear-gradient(135deg,#ffb3d9,#b46be6)" }} />
          <div style={{ background: "#e9e9eb", borderRadius: 26, padding: "10px 24px 8px", fontFamily: "PBo", fontSize: 38, color: INK }}>{keyword}</div>
          <div style={{ fontSize: 36, color: NEON }}>♥</div>
        </div> : <div style={{ height: 64 }} />}
        <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ flex: 1, border: `1px solid ${LINE}`, borderRadius: 999, padding: "14px 28px 10px", fontFamily: "PBo", fontSize: 38, color: posted || !typed ? GRAY : INK }}>
            {posted ? "댓글 달기..." : typed || "댓글 달기..."}{!posted && frame % 16 < 8 ? <span style={{ color: NEON }}>|</span> : null}</div>
          <div style={{ border: `1px solid ${LINE}`, borderRadius: 999, padding: "14px 30px 10px", fontFamily: "PX", fontSize: 32, color: "white", background: NEON,
            boxShadow: `0 0 40px ${NEON_A(0.5)}`, transform: `scale(${1 - press * 0.08})` }}>게시</div>
        </div>
      </div>
      {frame >= t1 - 4 ? <Cursor x={cx} y={cy} press={press} /> : null}
      {Array.from({ length: keyword.length }).map((_, i) => (
        <Sequence key={i} from={Math.round(t0 + i * 5)} durationInFrames={6} layout="none"><Audio src={staticFile("sfx/click_select.wav")} volume={0.22} /></Sequence>))}
      <Sequence from={click} durationInFrames={8} layout="none"><Audio src={staticFile("click.wav")} volume={0.5} /></Sequence>
    </AbsoluteFill>
  );
};

const DM: React.FC<any> = ({ items, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <div style={{ position: "absolute", inset: "24px 56px" }}>
      {items.map((t: string, i: number) => {
        const d = 3 + i * Math.round(dur * 0.28);
        const p = sp(frame, d, fps, 200, 15);
        return <div key={i} style={{ marginBottom: 18, background: "#f6f6f8", border: `1px solid ${LINE}`, borderRadius: 26, overflow: "hidden", opacity: p, transform: `translateY(${(1 - p) * -40}px)`,
          boxShadow: "0 10px 26px rgba(0,0,0,0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 20px 8px", background: "white", borderBottom: "1px solid #e2e2e6" }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: "linear-gradient(135deg,#ff6fb5,#8a00c4)" }} />
            <span style={{ flex: 1, fontFamily: "PX", fontSize: 26, color: INK, letterSpacing: 0.5 }}>DM</span>
            <span style={{ fontFamily: "PM", fontSize: 24, color: GRAY }}>방금</span>
          </div>
          <div style={{ padding: "12px 22px 10px", fontFamily: "PX", fontSize: 40, color: INK }}>📩 <Rich t={t} /></div>
          <Sequence from={d} durationInFrames={30} layout="none"><Audio src={staticFile("sfx/correct_notif.wav")} volume={0.3} /></Sequence>
        </div>;
      })}
    </div>
  );
};

const C: Record<string, React.FC<any>> = { clip: Clip, bill: Bill, logos: Logos, bars: Bars, price: Price, logo1: Logo1, account: Account, nox: NoX, comment: Comment, dm: DM };

export const GReel: React.FC<{ ep: string; data: any }> = ({ ep, data }) => {
  useFonts();
  const frame = useCurrentFrame();
  if (!data) return null;
  const t = frame / FPS;
  const cur = data.scenes.find((s: any) => frame >= f(s.a) && frame < f(s.b));
  const sub = data.subs.find((s: any) => frame >= f(s.a) && frame < f(s.b));
  const mode: string = cur ? cur.mode : "full";
  const subY = mode === "split" ? SPLIT_SUB : mode === "panel" ? PANEL_SUB : FULL_SUB;
  const faceBox: React.CSSProperties = mode === "full" ? { top: 0, height: 1920 } : mode === "split" ? { top: FACE_TOP_Y, height: 1920 - FACE_TOP_Y } : { top: 1920, height: 0 };
  const vidTop = mode === "split" ? (FACE_TOP_Y + 40 - data.faceTop) - FACE_TOP_Y : 0;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <div style={{ position: "absolute", left: 0, width: 1080, overflow: "hidden", ...faceBox }}>
        <OffthreadVideo src={staticFile(`${ep}/base.mp4`)} style={{ position: "absolute", left: 0, top: vidTop, width: 1080, height: 1920 }} />
      </div>
      {data.scenes.map((s: any, i: number) => {
        const Comp = C[s.type]; const dur = Math.max(1, f(s.b) - f(s.a));
        const bottom = s.mode === "split" ? SPLIT_CARD_BOTTOM : PANEL_CARD_BOTTOM;
        const hh = (data.headers || []).find((h: any) => f(s.a) >= f(h.a) && f(s.a) < f(h.b));
        return <Sequence key={i} from={f(s.a)} durationInFrames={dur} layout="none">
          <Win top={s.mode === "panel" ? PANEL_TOP : CARD_TOP} bottom={bottom} left={s.mode === "panel" ? PANEL_L : L} right2={s.mode === "panel" ? PANEL_R : R} title={hh ? hh.t.replace("|", " ") : s.url} right={s.label}><Comp {...s} dur={dur} /></Win>
          {s.sfx0 ? <Sequence durationInFrames={20} layout="none"><Audio src={staticFile("sfx/" + s.sfx0)} volume={0.28} /></Sequence> : null}
        </Sequence>;
      })}
      {/* 2026-12-12 사용자: 타이틀은 트리포 편처럼 겹치지 않는 곳에만. split = 카드 위 빈 공간, full(얼굴 전체) = 자막 아래 직사각형 스티커, panel = 없음 */}
      {mode === "split" ? <Title /> : null}
      {/* 22초, 마지막 얼굴 전체 타이틀은 사용자 요청으로 캡컷 텍스트로 넣음(BigTitle 은 참고용으로만 남김) */}
      {sub ? <Sub t={sub.t} y={subY} /> : null}  {/* 2026-12-12 사용자: 얼굴 전체(22초, 마지막)는 하단 자막 빼고 큰 타이틀 */}
      {data.ad && t < 3 ? <div style={{ position: "absolute", top: 110, left: 40, background: "rgba(0,0,0,0.5)", color: "white", fontFamily: "PS", fontSize: 28, padding: "6px 16px", borderRadius: 8 }}>{data.ad}</div> : null}
    </AbsoluteFill>
  );
};
