import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PINK, INK } from "./Examples";

// 2~14편용 범용 예시 장면들 (모두 가상 예시 데이터)
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const shadow = "0 30px 70px rgba(120,30,60,0.22)";
const dots = (dark = true) => ["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 15, height: 15, borderRadius: 8, background: c, opacity: dark ? 1 : 0.9 }} />);
const useSp = (at: number, d = 13, st = 170) => { const frame = useCurrentFrame(); const { fps } = useVideoConfig(); return spring({ frame: frame - at, fps, config: { damping: d, stiffness: st } }); };
const typeOf = (s: string, frame: number, a: number, cps = 2) => s.slice(0, Math.max(0, Math.floor((frame - a) / cps * 2)));

// ── 터미널 스크립트: cmd(입력·타자) / out / ok / err / ask / side(옆 말풍선) / keys(키 누름) / menu(선택 목록) ──
type TL = { t: string; s?: string; items?: string[]; sel?: number; at?: number };
export const Term: React.FC<{ dur: number; title?: string; lines: TL[]; w?: number; minH?: number }> = ({ dur, title = "Claude Code", lines, w = 900, minH = 300 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // 각 줄 시작 시각 자동 배치(at 없으면): 입력은 글자 수만큼, 출력은 6프레임 간격
  let t = 6; const at: number[] = [];
  lines.forEach((l) => { const a = l.at ?? t; at.push(a); t = a + (l.t === "cmd" ? Math.max(8, (l.s || "").length * 1.1) + 6 : l.t === "keys" ? 16 : l.t === "menu" ? 26 : 8); });
  const sc = Math.min(1, (dur - 4) / Math.max(1, t)); // 장면이 짧으면 전체 속도를 당김
  const A = at.map((x) => x * sc);
  const open = interpolate(frame, [0, 9], [0, 50], { ...clamp, easing: ease });
  return (
    <div style={{ width: w, borderRadius: 26, overflow: "hidden", background: "#17171d", boxShadow: shadow, clipPath: `inset(0 ${50 - open}% 0 ${50 - open}% round 26px)`, position: "relative" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 22px", background: "#25252d" }}>{dots()}<span style={{ marginLeft: 12, color: "#d97757", fontSize: 26, fontFamily: "BookkL" }}>✻ {title}</span></div>
      <div style={{ padding: "18px 28px 26px", fontFamily: "BookkL", letterSpacing: -0.5, minHeight: minH }}>
        {lines.map((l, i) => {
          if (frame < A[i]) return null;
          const sp = spring({ frame: frame - A[i], fps, config: { damping: 13, stiffness: 220 } });
          if (l.t === "cmd") {
            const s = l.s || ""; const n = Math.floor(interpolate(frame, [A[i], A[i] + Math.max(6, s.length * 1.1 * sc)], [0, s.length], clamp));
            const cur = i === lines.length - 1 || frame < A[i + 1];
            return <div key={i} style={{ fontSize: s.length > 26 ? 28 : 36, color: "white", padding: "6px 0", fontFamily: s.startsWith("/") || s.startsWith("npx") || s.startsWith("claude") ? "Menlo, monospace" : "BookkL" }}>
              <span style={{ color: PINK }}>❯ </span>{s.slice(0, n)}{cur && frame % 14 < 7 ? <span style={{ color: PINK }}>▌</span> : null}</div>;
          }
          if (l.t === "keys") return <div key={i} style={{ display: "flex", gap: 14, padding: "8px 0" }}>{(l.items || []).map((k, j) => {
            const p = interpolate(frame - A[i] - j * 6, [0, 2, 5], [1, 0.85, 1], clamp);
            return <div key={j} style={{ fontFamily: "Menlo, monospace", fontSize: 32, color: "#17171d", background: frame >= A[i] + j * 6 ? "#ffd3e2" : "#ddd", border: "3px solid #fff", borderBottomWidth: 7, borderRadius: 12, padding: "4px 18px", transform: `scale(${p})` }}>{k}</div>;
          })}</div>;
          if (l.t === "menu") return <div key={i} style={{ margin: "8px 0", border: "2px solid #3a3a46", borderRadius: 14, padding: "8px 14px", opacity: sp }}>
            {(l.items || []).map((m, j) => { const on = j === (l.sel ?? 0) && frame > A[i] + 12; return <div key={j} style={{ fontSize: 30, padding: "5px 10px", borderRadius: 8, color: on ? "white" : "#b9b9c8", background: on ? PINK : "transparent" }}>{on ? "❯ " : "  "}{m}</div>; })}
          </div>;
          if (l.t === "side") return <div key={i} style={{ position: "absolute", right: 18, top: 70, width: 360, background: "#fff", color: INK, borderRadius: 18, padding: "14px 18px", fontSize: 28, boxShadow: "0 14px 34px rgba(0,0,0,0.4)", transform: `translateX(${interpolate(sp, [0, 1], [400, 0])}px)` }}>
            <div style={{ fontSize: 20, color: PINK, fontFamily: "BookkB" }}>/btw 답변</div>{l.s}</div>;
          const col = l.t === "ok" ? "#4ade80" : l.t === "err" ? "#ff6b6b" : l.t === "ask" ? "#ffd166" : "#c9cad6";
          const ic = l.t === "ok" ? "✓ " : l.t === "err" ? "✕ " : l.t === "ask" ? "? " : "⏺ ";
          return <div key={i} style={{ fontSize: 31, color: col, padding: "5px 0", opacity: sp, transform: `translateX(${interpolate(sp, [0, 1], [24, 0])}px)` }}>{ic}{l.s}</div>;
        })}
      </div>
    </div>
  );
};

// ── 브라우저 창 틀 ──
const Browser: React.FC<{ url: string; w?: number; h?: number; children: React.ReactNode; tint?: string }> = ({ url, w = 900, h = 520, children, tint = "#f1eef0" }) => {
  const sp = useSp(0, 15, 130);
  return (
    <div style={{ width: w, borderRadius: 22, overflow: "hidden", background: "white", boxShadow: shadow, transform: `perspective(1400px) rotateX(${interpolate(sp, [0, 1], [18, 0])}deg) scale(${interpolate(sp, [0, 1], [0.86, 1])})`, opacity: Math.min(1, sp * 2) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "12px 18px", background: tint }}>{dots(false)}
        <div style={{ marginLeft: 12, flex: 1, background: "white", borderRadius: 10, padding: "6px 16px", fontSize: 22, color: "#6b5a62", fontFamily: "Menlo, monospace" }}>{url}</div></div>
      <div style={{ height: h, position: "relative", overflow: "hidden", fontFamily: "BookkL", letterSpacing: -0.5 }}>{children}</div>
    </div>
  );
};

// 홈페이지 생성: 요청 칩 → 사이트가 블록 단위로 조립
export const SiteGen: React.FC<{ dur: number }> = () => {
  const frame = useCurrentFrame();
  const blk = (i: number) => { const s = useSp(14 + i * 7, 12, 200); return { opacity: s, transform: `translateY(${interpolate(s, [0, 1], [40, 0])}px)` }; };
  const chips = ["업종: 브런치 카페", "메뉴: 4가지", "연락처: 02-123-4567"];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <div style={{ display: "flex", gap: 12 }}>{chips.map((c, i) => { const s = useSp(i * 4, 10, 220); return <div key={c} style={{ background: PINK, color: "white", fontFamily: "BookkB", fontSize: 28, padding: "8px 18px 4px", borderRadius: 999, transform: `scale(${s})` }}>{c}</div>; })}</div>
      <Browser url="my-brunch-cafe.com" w={860} h={400}>
        <div style={{ ...blk(0), background: "#fff4f7", padding: "16px 26px", display: "flex", justifyContent: "space-between", fontFamily: "BookkB", fontSize: 28, color: INK }}><span>🥐 Sunny Brunch</span><span style={{ color: PINK, fontSize: 22 }}>메뉴 · 오시는 길 · 예약</span></div>
        <div style={{ ...blk(1), margin: "16px 26px", height: 120, borderRadius: 18, background: "linear-gradient(120deg,#ffb3cf,#ffd9a8)", display: "flex", alignItems: "center", paddingLeft: 30, fontFamily: "BookkB", fontSize: 40, color: "white" }}>주말 아침, 햇살 브런치</div>
        <div style={{ display: "flex", gap: 14, margin: "0 26px" }}>{["🍳 에그베네딕트", "🥞 팬케이크", "🥗 샐러드", "☕ 라떼"].map((m, i) => <div key={m} style={{ ...blk(2 + i), flex: 1, background: "#f7f3f5", borderRadius: 14, padding: "18px 10px", textAlign: "center", fontSize: 24, color: INK }}>{m}</div>)}</div>
        <div style={{ ...blk(6), margin: "16px 26px", fontSize: 24, color: "#6b5a62" }}>📞 02-123-4567 · 서울 강남구</div>
      </Browser>
      {frame < 0 ? null : null}
    </div>
  );
};

// 등록 폼: 사이트 주소 입력 → 확인 → 완료
export const Register: React.FC<{ dur: number; brand: string; color: string; url: string; field: string; done: string; extra?: string }> = ({ dur, brand, color, url, field, done, extra }) => {
  const frame = useCurrentFrame();
  const v = "https://my-brunch-cafe.com";
  const tEnd = Math.min(30, dur * 0.4);
  const typed = v.slice(0, Math.floor(interpolate(frame, [8, tEnd], [0, v.length], clamp)));
  const press = tEnd + 4; const ok = useSp(press + 6, 9, 220); const ex = useSp(press + 16, 12, 200);
  return (
    <Browser url={url} w={880} h={460}>
      <div style={{ background: color, color: "white", padding: "18px 30px", fontFamily: "BookkB", fontSize: 34 }}>{brand}</div>
      <div style={{ padding: "26px 34px" }}>
        <div style={{ fontSize: 26, color: "#6b5a62" }}>{field}</div>
        <div style={{ display: "flex", gap: 14, marginTop: 10 }}>
          <div style={{ flex: 1, border: `3px solid ${color}`, borderRadius: 12, padding: "12px 18px", fontSize: 30, fontFamily: "Menlo, monospace", color: INK }}>{typed}{frame < press && frame % 14 < 7 ? "|" : ""}</div>
          <div style={{ background: color, color: "white", fontFamily: "BookkB", fontSize: 28, padding: "14px 26px 10px", borderRadius: 12, transform: `scale(${interpolate(frame - press, [0, 3, 7], [1, 0.85, 1], clamp)})` }}>추가</div>
        </div>
        {extra ? <div style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 12, fontSize: 28, color: INK, opacity: ex, transform: `translateX(${interpolate(ex, [0, 1], [30, 0])}px)` }}>
          <span style={{ background: "#f3eef0", borderRadius: 10, padding: "6px 14px", fontFamily: "Menlo, monospace" }}>{extra}</span> 제출</div> : null}
        <div style={{ marginTop: 26, display: "inline-flex", alignItems: "center", gap: 12, background: "#e9fbef", color: "#13804b", fontFamily: "BookkB", fontSize: 34, padding: "12px 24px 8px", borderRadius: 14, transform: `scale(${ok})`, opacity: ok }}>✓ {done}</div>
      </div>
    </Browser>
  );
};

// 검색 결과: 내 사이트의 파란 제목 + 회색 설명이 써짐
export const Serp: React.FC<{ dur: number }> = () => {
  const frame = useCurrentFrame();
  const t = "강남 브런치 카페 Sunny Brunch | 주말 브런치 예약";
  const d = "에그베네딕트·팬케이크 맛집. 강남역 5분, 주말 9시 오픈. 온라인 예약 가능.";
  const tt = t.slice(0, Math.floor(interpolate(frame, [10, 34], [0, t.length], clamp)));
  const dd = d.slice(0, Math.floor(interpolate(frame, [34, 60], [0, d.length], clamp)));
  const hl = useSp(8, 14, 160);
  return (
    <Browser url="search.naver.com/?q=강남 브런치 카페" w={900} h={470} tint="#eaf7ee">
      <div style={{ padding: "16px 30px", borderBottom: "1px solid #eee", display: "flex", gap: 14, alignItems: "center" }}>
        <span style={{ color: "#03c75a", fontFamily: "BookkB", fontSize: 30 }}>N</span>
        <div style={{ flex: 1, border: "3px solid #03c75a", borderRadius: 999, padding: "8px 20px", fontSize: 26 }}>강남 브런치 카페</div></div>
      <div style={{ margin: "18px 26px", padding: "18px 22px", borderRadius: 16, border: `4px solid ${PINK}`, background: "#fff7fa", transform: `scale(${interpolate(hl, [0, 1], [0.9, 1])})`, opacity: hl }}>
        <div style={{ fontSize: 20, color: "#13804b" }}>my-brunch-cafe.com</div>
        <div style={{ fontSize: 33, color: "#1a0dab", fontFamily: "BookkB", marginTop: 6, minHeight: 42 }}>{tt}</div>
        <div style={{ fontSize: 25, color: "#555", marginTop: 8, minHeight: 64, lineHeight: 1.35 }}>{dd}</div>
      </div>
      {[0, 1].map((i) => <div key={i} style={{ margin: "10px 48px", opacity: 0.35 }}><div style={{ width: 360, height: 18, background: "#c9c9de", borderRadius: 6 }} /><div style={{ width: 600, height: 14, background: "#e2e2e2", borderRadius: 6, marginTop: 10 }} /></div>)}
      <div style={{ position: "absolute", right: 30, top: 90, display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-end", opacity: interpolate(frame, [40, 48], [0, 1], clamp) }}>
        <span style={{ background: "#1a0dab", color: "white", fontSize: 20, padding: "3px 10px", borderRadius: 6 }}>메타 제목</span>
      </div>
    </Browser>
  );
};

// AI 답변: 질문 → 내 사이트를 인용해 답변
export const AIChat: React.FC<{ dur: number; question: string; answer: string; cite: string }> = ({ question: q, answer: a, cite }) => {
  const frame = useCurrentFrame();
  const qs = useSp(2, 13, 200); const as = useSp(16, 13, 170);
  const at = a.slice(0, Math.floor(interpolate(frame, [20, 54], [0, a.length], clamp)));
  const cs = useSp(58, 9, 220);
  return (
    <div style={{ width: 880, background: "white", borderRadius: 28, boxShadow: shadow, padding: "26px 30px", fontFamily: "BookkL", letterSpacing: -0.5 }}>
      <div style={{ display: "flex", justifyContent: "flex-end", opacity: qs, transform: `translateY(${interpolate(qs, [0, 1], [30, 0])}px)` }}>
        <div style={{ background: "#f1eef0", borderRadius: 22, padding: "14px 22px", fontSize: 32, color: INK, maxWidth: 640 }}>{q}</div></div>
      <div style={{ display: "flex", gap: 16, marginTop: 22, opacity: as }}>
        <div style={{ width: 52, height: 52, borderRadius: 26, background: "#111", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, flexShrink: 0 }}>✦</div>
        <div style={{ fontSize: 31, color: INK, lineHeight: 1.45, minHeight: 140 }}>{at}
          <div style={{ marginTop: 14, display: "inline-flex", gap: 8, alignItems: "center", background: "#fff0f5", border: `2px solid ${PINK}`, borderRadius: 999, padding: "6px 16px", fontSize: 24, color: PINK, transform: `scale(${cs})` }}>🔗 {cite}</div>
        </div>
      </div>
    </div>
  );
};

// 파일 카드: 파일 이름 + 내용 줄 타자
export const FileCard: React.FC<{ dur: number; name: string; lines: string[] }> = ({ name, lines }) => {
  const frame = useCurrentFrame();
  const total = lines.join("").length; let left = Math.floor(interpolate(frame, [8, 50], [0, total], clamp));
  const sp = useSp(0, 12, 150);
  return (
    <div style={{ width: 760, background: "white", borderRadius: 26, boxShadow: shadow, overflow: "hidden", transform: `rotate(${interpolate(sp, [0, 1], [-8, 0])}deg) scale(${sp})` }}>
      <div style={{ background: PINK, color: "white", padding: "14px 26px", fontFamily: "Menlo, monospace", fontSize: 30 }}>📄 {name}</div>
      <div style={{ padding: "20px 28px", fontFamily: "Menlo, monospace", fontSize: 26, color: INK, lineHeight: 1.6, minHeight: 240 }}>
        {lines.map((l, i) => { const s = l.slice(0, Math.max(0, left)); left -= l.length; return <div key={i} style={{ whiteSpace: "pre", color: l.startsWith("#") ? PINK : INK }}>{s}</div>; })}
      </div>
    </div>
  );
};

// 아이콘 격자: 채널 연결·에이전트·스타일 등 (켜지는 순서대로 핑크)
export const IconGrid: React.FC<{ dur: number; items: [string, string][]; cols?: number; size?: number; count?: string; on?: number[] }> = ({ dur, items, cols = 3, size = 230, count }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = Math.max(2, Math.min(8, (dur * 0.6) / items.length));
  return (
    <div style={{ position: "relative" }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap: 16 }}>
        {items.map(([ic, t], i) => {
          const a = 4 + i * step; const sp = spring({ frame: frame - a, fps, config: { damping: 10, stiffness: 220 } }); const on = frame >= a + 6;
          return <div key={i} style={{ height: size * 0.62, borderRadius: 24, background: on ? "white" : "rgba(255,255,255,0.55)", border: on ? `4px solid ${PINK}` : "4px solid transparent",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, boxShadow: on ? "0 12px 30px rgba(242,69,127,0.25)" : "none", transform: `scale(${interpolate(sp, [0, 1], [0.6, 1])})`, opacity: Math.max(0.25, sp) }}>
            <div style={{ fontSize: size * 0.22 }}>{ic}</div>
            {t ? <div style={{ fontFamily: "BookkB", fontSize: size * 0.13, color: INK, letterSpacing: -1 }}>{t}</div> : null}
            {on ? <div style={{ position: "absolute", marginTop: -size * 0.5, marginLeft: size * 0.7, fontSize: 26, color: PINK }}>●</div> : null}
          </div>;
        })}
      </div>
      {count ? <div style={{ position: "absolute", right: -24, bottom: -36, background: PINK, color: "white", fontFamily: "Wild", fontSize: 64, padding: "6px 28px", borderRadius: 24, transform: "rotate(-4deg)", boxShadow: "0 14px 34px rgba(242,69,127,0.45)" }}>
        {count.replace(/\d+/, (n) => String(Math.round(interpolate(frame, [4, 4 + items.length * step], [0, Number(n)], clamp))))}</div> : null}
    </div>
  );
};

// 광고 카드(가상 브랜드)
const ADS = [["오늘만 50% 할인", "#ff8fb4", "🛍️"], ["무료 체험 7일", "#7fb8ff", "📱"], ["1+1 이벤트", "#ffd166", "🧴"], ["첫 구매 쿠폰", "#5fd3a5", "🎁"], ["후기 3만개", "#c49bff", "⭐"], ["당일 배송", "#ffb36b", "🚚"]];
const AdCard: React.FC<{ i: number; w: number; badge?: string }> = ({ i, w, badge }) => {
  const [t, c, ic] = ADS[i % ADS.length];
  return <div style={{ width: w, background: "white", borderRadius: 16, overflow: "hidden", boxShadow: "0 8px 22px rgba(80,20,40,0.15)" }}>
    <div style={{ height: w * 0.62, background: `linear-gradient(135deg, ${c}, #fff)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: w * 0.25 }}>{ic}</div>
    <div style={{ padding: "8px 12px", fontFamily: "BookkB", fontSize: w * 0.09, color: INK }}>{t}</div>
    {badge ? <div style={{ margin: "0 12px 10px", fontSize: w * 0.07, color: "#6b5a62", fontFamily: "BookkL" }}>{badge}</div> : null}
  </div>;
};
export const AdLib: React.FC<{ dur: number }> = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const q = "경쟁사 브랜드"; const typed = q.slice(0, Math.floor(interpolate(frame, [6, 20], [0, q.length], clamp)));
  return (
    <Browser url="facebook.com/ads/library" w={900} h={480} tint="#e9eefb">
      <div style={{ padding: "14px 26px", display: "flex", gap: 12, alignItems: "center" }}>
        <span style={{ fontFamily: "BookkB", fontSize: 26, color: "#1877f2" }}>광고 라이브러리</span>
        <div style={{ flex: 1, border: "3px solid #1877f2", borderRadius: 999, padding: "6px 18px", fontSize: 26 }}>🔍 {typed}</div></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 196px)", gap: 14, padding: "6px 26px" }}>
        {Array.from({ length: 8 }).map((_, i) => { const s = spring({ frame: frame - 22 - i * 3, fps, config: { damping: 12, stiffness: 220 } }); return <div key={i} style={{ transform: `scale(${s})`, opacity: s }}><AdCard i={i} w={196} badge="게재 중" /></div>; })}
      </div>
    </Browser>
  );
};
export const Ranking: React.FC<{ dur: number }> = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const rows = [["뷰티 · 립틴트 숏폼", 96], ["식품 · 다이어트 도시락", 88], ["앱 · 가계부 앱", 81], ["패션 · 와이드 슬랙스", 74], ["교육 · 영어 회화", 66]];
  return (
    <Browser url="ads.tiktok.com/business/creativecenter" w={900} h={480} tint="#eef0f3">
      <div style={{ padding: "18px 30px 6px", fontFamily: "BookkB", fontSize: 32, color: INK }}>🔥 지금 뜨는 광고 TOP 5</div>
      {rows.map(([t, v], i) => { const s = spring({ frame: frame - 8 - i * 5, fps, config: { damping: 14, stiffness: 160 } }); return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "10px 30px" }}>
          <div style={{ width: 46, height: 46, borderRadius: 12, background: i === 0 ? PINK : "#2a1a22", color: "white", fontFamily: "BookkB", fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
          <div style={{ width: 330, fontSize: 27, color: INK }}>{t}</div>
          <div style={{ flex: 1, height: 26, background: "#f1eef0", borderRadius: 13, overflow: "hidden" }}><div style={{ width: `${(v as number) * s}%`, height: "100%", background: i === 0 ? PINK : "#ffb3cf", borderRadius: 13 }} /></div>
        </div>); })}
    </Browser>
  );
};
export const Gallery: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const y = -interpolate(frame, [0, dur], [0, 420], clamp);
  const cols = [0, 1, 2, 3];
  return (
    <Browser url="adsoftheworld.com" w={900} h={480} tint="#f3f3f3">
      <div style={{ display: "flex", gap: 14, padding: "14px 22px", transform: `translateY(${y}px)` }}>
        {cols.map((c) => <div key={c} style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: c % 2 ? 60 : 0 }}>
          {Array.from({ length: 5 }).map((_, k) => { const i = c * 5 + k; const hue = (i * 47) % 360; return <div key={k} style={{ width: 200, height: 150 + ((i * 37) % 90), borderRadius: 14, background: `linear-gradient(${i * 40}deg, hsl(${hue},80%,72%), hsl(${(hue + 60) % 360},70%,55%))`,
            display: "flex", alignItems: "flex-end", padding: 12, boxSizing: "border-box", fontFamily: "BookkB", fontSize: 22, color: "white" }}>{["Print", "Film", "Outdoor", "Digital", "Social"][i % 5]}</div>; })}
        </div>)}
      </div>
    </Browser>
  );
};
export const AdAge: React.FC<{ dur: number }> = () => {
  const frame = useCurrentFrame();
  const months = Math.round(interpolate(frame, [12, 34], [0, 4], clamp));
  const st = interpolate(frame, [34, 40, 43, 46], [2.6, 0.92, 1.05, 1], clamp);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
      <AdCard i={2} w={330} />
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ background: "white", borderRadius: 18, padding: "16px 24px", fontSize: 30, fontFamily: "BookkL", color: INK, boxShadow: shadow }}>게재 시작 <b style={{ fontFamily: "BookkB" }}>2026.06.12</b></div>
        <div style={{ fontFamily: "Wild", fontSize: 92, color: PINK, letterSpacing: -4 }}>{months}개월째</div>
        <div style={{ fontSize: 30, fontFamily: "BookkL", color: "#6b5a62" }}>계속 돌고 있는 광고</div>
        {frame >= 34 ? <div style={{ alignSelf: "flex-start", border: `5px solid ${PINK}`, color: PINK, fontFamily: "BookkB", fontSize: 40, padding: "6px 20px 2px", borderRadius: 14, transform: `scale(${st}) rotate(-6deg)` }}>효율 좋은 광고 ✓</div> : null}
      </div>
    </div>
  );
};
// 표: 행이 차례로 채워지고 공통점 강조
export const Table: React.FC<{ dur: number; cols: string[]; rows: string[][]; foot?: string }> = ({ dur, cols, rows, foot }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const fs = useSp(Math.min(rows.length * 8 + 14, dur * 0.7), 10, 200);
  return (
    <div style={{ width: 900, background: "white", borderRadius: 24, boxShadow: shadow, overflow: "hidden", fontFamily: "BookkL", letterSpacing: -0.5 }}>
      <div style={{ display: "grid", gridTemplateColumns: `90px repeat(${cols.length}, 1fr)`, background: PINK, color: "white", fontFamily: "BookkB", fontSize: 28 }}>
        <div style={{ padding: 14 }}>#</div>{cols.map((c) => <div key={c} style={{ padding: 14 }}>{c}</div>)}</div>
      {rows.map((r, i) => { const s = spring({ frame: frame - 6 - i * 8, fps, config: { damping: 14, stiffness: 200 } }); return (
        <div key={i} style={{ display: "grid", gridTemplateColumns: `90px repeat(${cols.length}, 1fr)`, borderTop: "1px solid #f1e3e8", fontSize: 25, color: INK, opacity: s, transform: `translateX(${interpolate(s, [0, 1], [40, 0])}px)` }}>
          <div style={{ padding: 14, color: PINK, fontFamily: "BookkB" }}>광고{i + 1}</div>{r.map((c, j) => <div key={j} style={{ padding: 14 }}>{c}</div>)}</div>); })}
      {foot ? <div style={{ background: "#fff0f5", padding: "16px 20px", fontFamily: "BookkB", fontSize: 30, color: PINK, opacity: fs, transform: `scale(${interpolate(fs, [0, 1], [0.9, 1])})` }}>{foot}</div> : null}
    </div>
  );
};

// 채팅 문맥: 질문할 때마다 앞 대화를 다시 읽음 + 토큰 미터
export const Context: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const msgs = ["보고서 초안 써줘", "표로 바꿔줘", "숫자 다시 확인해줘", "제목 바꿔줘", "요약도 해줘"];
  const step = Math.max(8, (dur - 10) / msgs.length);
  const n = Math.min(msgs.length, Math.floor(frame / step) + 1);
  const scan = (frame % step) / step;
  return (
    <div style={{ display: "flex", gap: 30, alignItems: "flex-end" }}>
      <div style={{ width: 560, background: "white", borderRadius: 24, boxShadow: shadow, padding: "18px 22px", position: "relative", overflow: "hidden", height: 470 }}>
        {msgs.slice(0, n).map((m, i) => { const s = spring({ frame: frame - i * step, fps, config: { damping: 13, stiffness: 200 } }); return (
          <div key={i} style={{ marginBottom: 12, opacity: s }}>
            <div style={{ display: "flex", justifyContent: "flex-end" }}><div style={{ background: "#f1eef0", borderRadius: 16, padding: "8px 16px", fontSize: 26, fontFamily: "BookkL", color: INK }}>{m}</div></div>
            <div style={{ height: 14, width: 380, background: "#ece4e8", borderRadius: 7, marginTop: 8 }} /></div>); })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: `${scan * 100}%`, background: "linear-gradient(transparent 70%, rgba(242,69,127,0.25))", borderBottom: `3px solid ${PINK}` }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <div style={{ width: 110, height: 400, borderRadius: 24, background: "white", boxShadow: shadow, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", bottom: 0, width: "100%", height: `${interpolate(frame, [0, dur], [10, 96], clamp)}%`, background: `linear-gradient(0deg, ${PINK}, #ffb3cf)` }} /></div>
        <div style={{ fontFamily: "BookkB", fontSize: 30, color: INK }}>사용량</div>
      </div>
    </div>
  );
};

// 클로드코드 + 모즈 패널(대시보드/상태줄 알림/실행 전 검사)
export const ModDemo: React.FC<{ dur: number; mode: "dash" | "status" | "guard" | "phone" }> = ({ dur, mode }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const ps = spring({ frame: frame - 8, fps, config: { damping: 13, stiffness: 150 } });
  if (mode === "phone") {
    const morph = interpolate(frame, [dur * 0.45, dur * 0.6], [0, 1], clamp);
    const ws = [["☀️", "22°"], ["📅", "10/16"], ["🔋", "84%"], ["🎵", "재생"]];
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
        <div style={{ width: 260, height: 480, borderRadius: 44, background: "linear-gradient(160deg,#ffd9ea,#d6ecff)", border: "8px solid #2a1a22", padding: 24, boxSizing: "border-box", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, alignContent: "start" }}>
          {ws.map(([ic, t], i) => { const s = spring({ frame: frame - 4 - i * 4, fps, config: { damping: 10, stiffness: 220 } }); return <div key={i} style={{ height: 90, borderRadius: 20, background: "white", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${s})`, fontSize: 34 }}>{ic}<span style={{ fontSize: 20, fontFamily: "BookkB", color: INK }}>{t}</span></div>; })}
        </div>
        <div style={{ fontSize: 60, color: PINK, fontFamily: "Wild", opacity: morph }}>→</div>
        <div style={{ width: 520, height: 400, borderRadius: 22, background: "#17171d", boxShadow: shadow, overflow: "hidden", opacity: morph, transform: `scale(${interpolate(morph, [0, 1], [0.8, 1])})`, display: "flex" }}>
          <div style={{ flex: 1, padding: 20, fontFamily: "Menlo, monospace", fontSize: 20, color: "#c9cad6" }}><div style={{ color: "#d97757" }}>✻ Claude Code</div><div style={{ marginTop: 14 }}>❯ _</div></div>
          <div style={{ width: 190, background: "#24242e", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
            {["📊 오늘 3건", "✅ 완료 2", "⏳ 진행 1"].map((t, i) => { const s = spring({ frame: frame - dur * 0.6 - i * 4, fps, config: { damping: 10, stiffness: 220 } }); return <div key={i} style={{ background: PINK, color: "white", borderRadius: 12, padding: "12px 10px", fontFamily: "BookkB", fontSize: 22, transform: `scale(${s})` }}>{t}</div>; })}
          </div>
        </div>
      </div>
    );
  }
  const panel = mode === "dash" ? (
    <div style={{ width: 300, background: "#24242e", padding: 18, display: "flex", flexDirection: "column", gap: 12, transform: `translateX(${interpolate(ps, [0, 1], [320, 0])}px)` }}>
      <div style={{ color: PINK, fontFamily: "BookkB", fontSize: 24 }}>📊 내 대시보드</div>
      {[["오늘 게시", "3 / 3"], ["새 댓글", "27"], ["팔로워", "+12"], ["실패", "0"]].map(([k, v], i) => { const s = spring({ frame: frame - 14 - i * 5, fps, config: { damping: 12, stiffness: 200 } }); return (
        <div key={k} style={{ background: "#2f2f3a", borderRadius: 12, padding: "10px 14px", display: "flex", justifyContent: "space-between", fontSize: 24, color: "#ddd", fontFamily: "BookkL", opacity: s }}><span>{k}</span><b style={{ color: "white", fontFamily: "BookkB" }}>{v}</b></div>); })}
    </div>) : null;
  const typedCmd = "rm -rf ./고객데이터";
  return (
    <div style={{ width: 900, height: 470, borderRadius: 24, background: "#17171d", boxShadow: shadow, overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 20px", background: "#25252d" }}>{dots()}<span style={{ marginLeft: 12, color: "#d97757", fontSize: 24, fontFamily: "BookkL" }}>✻ Claude Code</span></div>
      <div style={{ flex: 1, display: "flex" }}>
        <div style={{ flex: 1, padding: "18px 24px", fontFamily: "BookkL", fontSize: 28, color: "#c9cad6" }}>
          <div><span style={{ color: PINK }}>❯ </span>{mode === "guard" ? <span style={{ fontFamily: "Menlo, monospace", color: "white" }}>{typedCmd.slice(0, Math.floor(interpolate(frame, [6, 22], [0, typedCmd.length], clamp)))}</span> : "블로그 글 10개 예약해줘"}</div>
          <div style={{ marginTop: 14, opacity: 0.8 }}>⏺ 작업 중…</div>
          {mode === "guard" && frame > 26 ? <div style={{ marginTop: 22, border: "3px solid #ff6b6b", borderRadius: 16, padding: "14px 18px", color: "#ff6b6b", fontFamily: "BookkB", fontSize: 32, transform: `scale(${spring({ frame: frame - 26, fps, config: { damping: 8, stiffness: 260 } })})` }}>⛔ 실행 전 검사: 위험한 명령이라 막았어요</div> : null}
        </div>
        {panel}
      </div>
      {mode === "status" ? (
        <div style={{ background: "#25252d", padding: "12px 22px", display: "flex", gap: 20, fontSize: 26, fontFamily: "BookkL", color: "#c9cad6", alignItems: "center" }}>
          <span>상태줄</span>
          <span style={{ background: frame > 20 ? "#13804b" : "#3a3a46", color: "white", borderRadius: 10, padding: "4px 12px" }}>{frame > 20 ? "✓ 작업 끝" : "⏳ 진행 중"}</span>
          <span style={{ background: frame > 36 ? "#c62828" : "#3a3a46", color: "white", borderRadius: 10, padding: "4px 12px", transform: `scale(${frame > 36 ? spring({ frame: frame - 36, fps, config: { damping: 8, stiffness: 260 } }) : 1})` }}>{frame > 36 ? "⚠ 실패 1건" : "실패 0"}</span>
        </div>) : null}
    </div>
  );
};

// DB 표 / 브라우저 개발자도구 / 에이전트 팀 / 가지치기 / 프로젝트 파일 / 추천인 가입
export const DB: React.FC<{ dur: number }> = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const rows = [["1", "kim@ex.com", "2026-10-01"], ["2", "lee@ex.com", "2026-10-03"], ["3", "park@ex.com", "2026-10-09"]];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "center" }}>
      <Term dur={30} title="Claude Code · Supabase 연결" w={880} minH={90} lines={[{ t: "cmd", s: "가입한 회원 몇 명이야?" }, { t: "ok", s: "users 테이블 확인 → 3명" }]} />
      <div style={{ width: 880, background: "white", borderRadius: 20, boxShadow: shadow, overflow: "hidden", fontFamily: "Menlo, monospace", fontSize: 24 }}>
        <div style={{ display: "grid", gridTemplateColumns: "80px 1fr 1fr", background: "#3ecf8e", color: "white", padding: "10px 18px" }}><span>id</span><span>email</span><span>created_at</span></div>
        {rows.map((r, i) => { const s = spring({ frame: frame - 26 - i * 4, fps, config: { damping: 13, stiffness: 220 } }); return <div key={i} style={{ display: "grid", gridTemplateColumns: "80px 1fr 1fr", padding: "8px 18px", color: INK, borderTop: "1px solid #eee", opacity: s, background: frame > 46 ? "#effcf5" : "white" }}>{r.map((c) => <span key={c}>{c}</span>)}</div>; })}
      </div>
    </div>
  );
};
export const DevTools: React.FC<{ dur: number; fix?: boolean }> = ({ dur, fix }) => {
  const frame = useCurrentFrame();
  const fixAt = fix === undefined ? dur * 0.6 : fix ? 8 : 99999; const fixed = frame > fixAt;
  return (
    <Browser url="localhost:3000" w={900} h={470}>
      <div style={{ display: "flex", height: "100%" }}>
        <div style={{ flex: 1, padding: 24 }}>
          <div style={{ fontFamily: "BookkB", fontSize: 32, color: INK }}>회원가입</div>
          <div style={{ marginTop: 16, height: 46, border: "2px solid #ddd", borderRadius: 10 }} /><div style={{ marginTop: 12, height: 46, border: "2px solid #ddd", borderRadius: 10 }} />
          <div style={{ marginTop: 18, background: fixed ? PINK : "#bbb", color: "white", borderRadius: 12, padding: "12px", textAlign: "center", fontFamily: "BookkB", fontSize: 26 }}>{fixed ? "가입하기" : "버튼이 안 눌려요"}</div>
        </div>
        <div style={{ width: 400, background: "#1e1e24", padding: 16, fontFamily: "Menlo, monospace", fontSize: 20, color: "#ddd" }}>
          <div style={{ color: "#aaa", marginBottom: 10 }}>Console · Claude 확인 중</div>
          <div style={{ color: "#ff6b6b", background: "rgba(255,80,80,0.12)", padding: 8, borderRadius: 6, textDecoration: fixed ? "line-through" : "none", opacity: interpolate(frame, [6, 12], [0, 1], clamp) }}>✕ TypeError: submit is not a function</div>
          {fixed ? <div style={{ color: "#4ade80", marginTop: 12 }}>✓ Claude가 수정함 · 오류 0</div> : null}
        </div>
      </div>
    </Browser>
  );
};
export const Agents: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const teams: [string, number][] = [["기획", 5], ["개발", 9], ["검수", 5]];
  let k = 0;
  return (
    <div style={{ display: "flex", gap: 22 }}>
      {teams.map(([t, n], ti) => (
        <div key={t} style={{ width: 280, background: "white", borderRadius: 24, boxShadow: shadow, padding: "16px 16px 20px" }}>
          <div style={{ fontFamily: "BookkB", fontSize: 32, color: PINK, textAlign: "center" }}>{t}팀</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", marginTop: 12 }}>
            {Array.from({ length: n }).map((_, i) => { const a = 6 + (k++) * Math.max(1, (dur * 0.55) / 19); const s = spring({ frame: frame - a, fps, config: { damping: 9, stiffness: 240 } }); return <div key={i} style={{ width: 66, height: 66, borderRadius: 33, background: `hsl(${330 + ti * 25},85%,${78 - (i % 3) * 8}%)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, transform: `scale(${s})` }}>🤖</div>; })}
          </div>
        </div>
      ))}
      <div style={{ position: "absolute", right: 60, bottom: 20, background: PINK, color: "white", fontFamily: "Wild", fontSize: 60, padding: "4px 26px", borderRadius: 22, transform: "rotate(-4deg)" }}>에이전트 {Math.round(interpolate(frame, [6, 6 + dur * 0.55], [0, 19], clamp))}개</div>
    </div>
  );
};
export const Styles: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const n = Math.round(interpolate(frame, [4, dur * 0.7], [1, 43], clamp));
  return (
    <div style={{ position: "relative" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 96px)", gap: 10 }}>
        {Array.from({ length: 32 }).map((_, i) => { const on = i < n * 32 / 43; const hue = (i * 29) % 360; return <div key={i} style={{ width: 96, height: 96, borderRadius: 16, transform: `scale(${on ? 1 : 0.4}) rotate(${on ? 0 : 30}deg)`, opacity: on ? 1 : 0.15,
          background: i % 3 === 0 ? `repeating-linear-gradient(${i * 20}deg, hsl(${hue},80%,70%) 0 10px, hsl(${hue},70%,55%) 10px 20px)` : i % 3 === 1 ? `radial-gradient(circle at 30% 30%, hsl(${hue},90%,80%), hsl(${(hue + 80) % 360},70%,45%))` : `conic-gradient(from ${i * 30 + frame * 4}deg, hsl(${hue},85%,65%), hsl(${(hue + 120) % 360},85%,65%), hsl(${hue},85%,65%))` }} />; })}
      </div>
      <div style={{ position: "absolute", right: -20, bottom: -40, background: PINK, color: "white", fontFamily: "Wild", fontSize: 64, padding: "4px 26px", borderRadius: 22, transform: "rotate(-4deg)", boxShadow: "0 14px 34px rgba(242,69,127,0.45)" }}>스타일 {n}개</div>
    </div>
  );
};
export const Branch: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const p1 = interpolate(frame, [0, dur * 0.35], [0, 1], clamp); const p2 = interpolate(frame, [dur * 0.3, dur * 0.75], [0, 1], clamp);
  return (
    <svg width={900} height={460}>
      <line x1={60} y1={150} x2={60 + 780 * p1} y2={150} stroke="#2a1a22" strokeWidth={10} strokeLinecap="round" />
      <path d={`M 330 150 C 430 150, 430 330, 530 330 L ${530 + 310 * p2} 330`} stroke={PINK} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={900} strokeDashoffset={900 * (1 - p2)} />
      {[60, 200, 330].map((x) => <circle key={x} cx={x} cy={150} r={20} fill="#2a1a22" opacity={p1 > (x - 60) / 780 ? 1 : 0} />)}
      <circle cx={840} cy={150} r={20} fill="#2a1a22" opacity={p1 > 0.98 ? 1 : 0} />
      <circle cx={840} cy={330} r={22} fill={PINK} opacity={p2 > 0.98 ? 1 : 0} />
      <text x={600} y={120} fontSize={34} fontFamily="BookkB" fill="#2a1a22" opacity={p1}>원래 대화 (그대로)</text>
      <text x={560} y={400} fontSize={34} fontFamily="BookkB" fill={PINK} opacity={p2}>/branch → 새 방향 시도</text>
    </svg>
  );
};
export const Project: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const files = ["📄 브랜드 가이드.pdf", "📊 월간 리포트.xlsx", "📝 말투 예시.docx"];
  const bs = spring({ frame: frame - dur * 0.6, fps, config: { damping: 9, stiffness: 220 } });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {files.map((f, i) => { const p = interpolate(frame, [6 + i * 8, 18 + i * 8], [0, 1], { ...clamp, easing: ease }); return <div key={f} style={{ background: "white", borderRadius: 14, padding: "12px 18px", fontFamily: "BookkL", fontSize: 28, color: INK, boxShadow: "0 8px 20px rgba(80,20,40,0.12)", transform: `translateX(${p * 360}px) scale(${1 - p * 0.6})`, opacity: 1 - p * 0.9 }}>{f}</div>; })}
      </div>
      <div style={{ position: "relative", width: 360, height: 300, borderRadius: 30, background: "linear-gradient(160deg,#ffb3cf,#f2457f)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: shadow }}>
        <div style={{ fontSize: 90 }}>📁</div><div style={{ fontFamily: "BookkB", fontSize: 42, color: "white" }}>프로젝트</div>
        <div style={{ position: "absolute", bottom: -40, background: "white", color: PINK, fontFamily: "BookkB", fontSize: 30, padding: "10px 20px 6px", borderRadius: 999, boxShadow: shadow, transform: `scale(${bs})` }}>다시 써도 한도 거의 ✕</div>
      </div>
    </div>
  );
};
export const Signup: React.FC<{ dur: number }> = () => {
  const frame = useCurrentFrame();
  const v = "이슬"; const typed = v.slice(0, Math.floor(interpolate(frame, [14, 24], [0, v.length], clamp)));
  const ok = useSp(32, 9, 220);
  return (
    <Browser url="uplika.com/ko" w={820} h={460}>
      <div style={{ padding: "26px 40px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ fontFamily: "BookkB", fontSize: 38, color: INK }}>회원가입</div>
        {["이메일", "비밀번호"].map((l) => <div key={l} style={{ border: "2px solid #e5dde1", borderRadius: 12, padding: "12px 18px", fontSize: 26, color: "#aaa" }}>{l}</div>)}
        <div style={{ border: `3px solid ${PINK}`, borderRadius: 12, padding: "12px 18px", fontSize: 28, color: INK }}><span style={{ color: PINK, fontFamily: "BookkB" }}>추천인 </span>{typed}{frame < 26 && frame % 14 < 7 ? "|" : ""}</div>
        <div style={{ alignSelf: "flex-start", background: "#e9fbef", color: "#13804b", fontFamily: "BookkB", fontSize: 34, padding: "10px 22px 6px", borderRadius: 14, transform: `scale(${ok})` }}>✓ 베타 기간 무료</div>
      </div>
    </Browser>
  );
};
// 컴팩트 채널 업로드: 말 한마디 → 채널마다 업로드 체크
export const Multi: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const chs = [["🧵", "스레드"], ["📸", "인스타"], ["▶️", "유튜브"], ["🎵", "틱톡"], ["📝", "블로그"], ["👍", "페북"]];
  const msg = "이 영상 유튜브랑 틱톡, 인스타에 올려줘";
  const typed = msg.slice(0, Math.floor(interpolate(frame, [4, 24], [0, msg.length], clamp)));
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <div style={{ background: "#17171d", color: "white", borderRadius: 20, padding: "16px 26px", fontSize: 32, fontFamily: "BookkL", boxShadow: shadow, minWidth: 700 }}><span style={{ color: PINK }}>❯ </span>{typed}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 132px)", gap: 12 }}>
        {chs.map(([ic, t], i) => { const a = 28 + i * Math.max(3, (dur - 40) / 6); const s = spring({ frame: frame - a, fps, config: { damping: 9, stiffness: 240 } }); return (
          <div key={t} style={{ height: 150, borderRadius: 22, background: "white", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative", boxShadow: "0 10px 24px rgba(80,20,40,0.12)" }}>
            <div style={{ fontSize: 50 }}>{ic}</div><div style={{ fontFamily: "BookkB", fontSize: 24, color: INK }}>{t}</div>
            <div style={{ position: "absolute", top: -12, right: -10, width: 44, height: 44, borderRadius: 22, background: PINK, color: "white", fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${s})` }}>✓</div>
          </div>); })}
      </div>
    </div>
  );
};
