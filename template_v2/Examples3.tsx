import React from "react";
import { Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { PINK, INK } from "./Examples";

// 2편 이후: 자막 한 줄(1~2초)마다 바뀌는 짧은 장면들 — 글꼴은 부크크고딕(BookkB 굵게 / BookkL 얇게)
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const shadow = "0 30px 70px rgba(120,30,60,0.22)";
const B = "BookkB", L = "BookkL";
const sp = (frame: number, fps: number, at = 0, d = 12, st = 190) => spring({ frame: frame - at, fps, config: { damping: d, stiffness: st } });
const Dots = () => <>{["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 15, height: 15, borderRadius: 8, background: c }} />)}</>;
const Win: React.FC<{ url: string; w?: number; h?: number; tint?: string; children: React.ReactNode }> = ({ url, w = 880, h = 440, tint = "#f1eef0", children }) => (
  <div style={{ width: w, borderRadius: 22, overflow: "hidden", background: "white", boxShadow: shadow }}>
    <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "12px 18px", background: tint }}><Dots />
      <div style={{ marginLeft: 12, flex: 1, background: "white", borderRadius: 10, padding: "6px 16px", fontSize: 22, color: "#6b5a62", fontFamily: L }}>{url}</div></div>
    <div style={{ height: h, position: "relative", overflow: "hidden", fontFamily: L }}>{children}</div>
  </div>
);
const typed = (s: string, frame: number, a: number, b: number) => s.slice(0, Math.floor(interpolate(frame, [a, b], [0, s.length], clamp)));

// 로고 + 이름 크게 (스티커처럼 튀어나옴)
export const Logo: React.FC<{ dur: number; img: string; name: string; sub?: string }> = ({ img, name, sub }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = sp(frame, fps, 0, 8, 230); const t = sp(frame, fps, 5, 13, 180);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <div style={{ padding: 14, background: "white", borderRadius: 64, boxShadow: shadow, transform: `scale(${s}) rotate(${interpolate(s, [0, 1], [-25, -4])}deg)` }}>
        <Img src={staticFile(img)} style={{ width: 230, height: 230, borderRadius: 52, display: "block" }} /></div>
      <div style={{ fontFamily: "Wild", fontSize: name.length > 9 ? 70 : 88, color: INK, letterSpacing: -3, opacity: t, transform: `translateY(${interpolate(t, [0, 1], [30, 0])}px)` }}>{name}</div>
      {sub ? <div style={{ fontFamily: L, fontSize: 42, color: "#6b4a57", opacity: t }}>{sub}</div> : null}
    </div>
  );
};

// 홈페이지 조립 단계(stage 0: 요청 / 1: 업종·메뉴 / 2: 연락처 / 3: 완성 도장)
export const SiteBuild: React.FC<{ dur: number; stage: number }> = ({ stage }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const a = (st: number, k = 0) => (stage > st ? 1 : stage === st ? sp(frame, fps, 3 + k * 4, 12, 200) : 0);
  const blk = (st: number, k = 0): React.CSSProperties => ({ opacity: a(st, k), transform: `translateY(${interpolate(a(st, k), [0, 1], [40, 0])}px)` });
  const chip = (t: string, st: number, k: number) => <div style={{ ...blk(st, k), background: PINK, color: "white", fontFamily: B, fontSize: 30, padding: "8px 20px 4px", borderRadius: 999 }}>{t}</div>;
  const stamp = stage >= 3 ? interpolate(frame, [4, 10, 13, 16], [2.6, 0.92, 1.05, 1], clamp) : 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, position: "relative" }}>
      <div style={{ display: "flex", gap: 12, minHeight: 50 }}>
        <div style={{ background: "#17171d", color: "white", fontFamily: L, fontSize: 30, padding: "8px 20px", borderRadius: 999 }}><span style={{ color: PINK }}>❯ </span>{stage === 0 ? typed("홈페이지 만들어줘", frame, 2, 18) : "홈페이지 만들어줘"}</div>
        {stage >= 1 ? chip("업종 · 메뉴", 1, 0) : null}{stage >= 2 ? chip("연락처", 2, 0) : null}
      </div>
      <Win url="my-brunch-cafe.com" w={840} h={360}>
        <div style={{ ...blk(1, 0), background: "#fff4f7", padding: "14px 24px", display: "flex", justifyContent: "space-between", fontFamily: B, fontSize: 28, color: INK }}><span>🥐 Sunny Brunch</span><span style={{ color: PINK, fontSize: 22 }}>메뉴 · 예약</span></div>
        <div style={{ ...blk(1, 1), margin: "14px 24px", height: 100, borderRadius: 18, background: "linear-gradient(120deg,#ffb3cf,#ffd9a8)", display: "flex", alignItems: "center", paddingLeft: 28, fontFamily: B, fontSize: 38, color: "white" }}>주말 아침, 햇살 브런치</div>
        <div style={{ display: "flex", gap: 12, margin: "0 24px" }}>{["🍳 베네딕트", "🥞 팬케이크", "🥗 샐러드", "☕ 라떼"].map((m, i) => <div key={m} style={{ ...blk(1, 2 + i * 0.5), flex: 1, background: "#f7f3f5", borderRadius: 14, padding: "16px 6px", textAlign: "center", fontSize: 24, color: INK }}>{m}</div>)}</div>
        <div style={{ ...blk(2, 0), margin: "16px 24px", fontSize: 26, color: "#6b4a57", fontFamily: B }}>📞 02-123-4567 · 서울 강남구</div>
        {stage === 0 ? <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: L, fontSize: 34, color: "#c9b5bd" }}>빈 페이지</div> : null}
      </Win>
      {stage >= 3 ? <div style={{ position: "absolute", right: -10, bottom: 30, border: `6px solid ${PINK}`, color: PINK, background: "rgba(255,255,255,0.9)", fontFamily: "Wild", fontSize: 52, padding: "8px 24px 2px", borderRadius: 16, transform: `scale(${stamp}) rotate(-8deg)` }}>완성 ✓</div> : null}
    </div>
  );
};

// 배포(stage 0: 완성 사이트 / 1: "배포해줘" / 2: 버셀 진행 / 3: 주소 생김)
export const Deploy: React.FC<{ dur: number; stage: number }> = ({ dur, stage }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  if (stage === 0) { const s = sp(frame, fps, 0, 11, 170); return (
    <div style={{ transform: `scale(${interpolate(s, [0, 1], [0.8, 1])}) rotate(${interpolate(s, [0, 1], [6, -2])}deg)`, opacity: s }}>
      <Win url="localhost:3000" w={700} h={300}><div style={{ background: "linear-gradient(120deg,#ffb3cf,#ffd9a8)", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Wild", fontSize: 56, color: "white" }}>🥐 Sunny Brunch</div></Win>
      <div style={{ textAlign: "center", marginTop: 18, fontFamily: B, fontSize: 40, color: INK }}>내 컴퓨터에만 있는 상태</div></div>); }
  if (stage === 1) return (
    <div style={{ width: 860, background: "#17171d", borderRadius: 26, padding: "26px 34px", boxShadow: shadow, fontFamily: "Wild", fontSize: 64, color: "white" }}>
      <span style={{ color: PINK }}>❯ </span>{typed("배포해줘", frame, 2, 14)}<span style={{ color: PINK, opacity: frame % 14 < 7 ? 1 : 0 }}>▌</span></div>);
  if (stage === 2) { const p = interpolate(frame, [2, Math.max(10, dur - 4)], [0, 100], { ...clamp, easing: ease }); return (
    <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
      <Img src={staticFile("logo/vercel.png")} style={{ width: 170, height: 170, borderRadius: 36, transform: `rotate(${frame * 3}deg)` }} />
      <div style={{ width: 560 }}><div style={{ fontFamily: B, fontSize: 46, color: INK }}>버셀에 올리는 중… {Math.round(p)}%</div>
        <div style={{ marginTop: 18, height: 30, borderRadius: 15, background: "white", overflow: "hidden", boxShadow: shadow }}><div style={{ width: `${p}%`, height: "100%", background: PINK }} /></div></div>
    </div>); }
  const s = sp(frame, fps, 0, 8, 230);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <div style={{ fontFamily: B, fontSize: 44, color: "#13804b" }}>✓ 인터넷 주소 생성</div>
      <div style={{ background: "white", border: `6px solid ${PINK}`, borderRadius: 999, padding: "18px 40px 12px", fontFamily: B, fontSize: 50, color: INK, transform: `scale(${s})`, boxShadow: shadow }}>🔗 my-brunch-cafe.vercel.app</div>
    </div>
  );
};

// 검색결과 없음
export const NoResult: React.FC<{ dur: number }> = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = sp(frame, fps, 10, 8, 240);
  return (
    <Win url="search.naver.com" w={860} h={360} tint="#eaf7ee">
      <div style={{ padding: "18px 28px", display: "flex", gap: 14, alignItems: "center" }}>
        <Img src={staticFile("logo/naver.png")} style={{ width: 54, height: 54, borderRadius: 12 }} />
        <div style={{ flex: 1, border: "3px solid #03c75a", borderRadius: 999, padding: "8px 20px", fontSize: 30 }}>{typed("Sunny Brunch", frame, 0, 10)}</div></div>
      <div style={{ textAlign: "center", marginTop: 40, transform: `scale(${s})` }}>
        <div style={{ fontSize: 90 }}>🤷</div>
        <div style={{ fontFamily: B, fontSize: 50, color: INK }}>검색결과가 없습니다</div></div>
    </Win>
  );
};

// 검색결과 단계(stage 0: 키워드 입력 / 1: 파란 제목 / 2: 회색 설명)
export const SerpStep: React.FC<{ dur: number; stage: number }> = ({ stage }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = "강남 브런치 카페 Sunny Brunch | 주말 예약"; const d = "에그베네딕트 맛집. 강남역 5분, 주말 9시 오픈.";
  const kw = "강남 브런치 카페";
  const lab = (txt: string, show: boolean) => show ? <span style={{ marginLeft: 12, background: PINK, color: "white", fontFamily: B, fontSize: 22, padding: "4px 12px 0", borderRadius: 8, verticalAlign: "middle", transform: `scale(${sp(frame, fps, 2, 8, 240)})`, display: "inline-block" }}>{txt}</span> : null;
  return (
    <Win url={`search.naver.com/?q=${kw}`} w={880} h={380} tint="#eaf7ee">
      <div style={{ padding: "16px 28px", display: "flex", gap: 14, alignItems: "center", borderBottom: "1px solid #eee" }}>
        <Img src={staticFile("logo/naver.png")} style={{ width: 50, height: 50, borderRadius: 12 }} />
        <div style={{ flex: 1, border: `3px solid ${stage === 0 ? PINK : "#03c75a"}`, borderRadius: 999, padding: "8px 20px", fontSize: 32, fontFamily: B }}>{stage === 0 ? typed(kw, frame, 2, 18) : kw}</div>
        {stage === 0 ? <span style={{ fontFamily: B, fontSize: 26, color: PINK }}>← 키워드</span> : null}</div>
      <div style={{ margin: "20px 26px", padding: "16px 22px", borderRadius: 16, border: stage >= 1 ? `4px solid ${PINK}` : "4px dashed #e2d6db", background: "#fff7fa", minHeight: 170 }}>
        <div style={{ fontSize: 22, color: "#13804b" }}>my-brunch-cafe.com</div>
        <div style={{ fontSize: 36, color: "#1a0dab", fontFamily: B, marginTop: 6, minHeight: 46 }}>{stage === 1 ? typed(t, frame, 2, 20) : stage > 1 ? t : ""}{lab("제목", stage === 1)}</div>
        <div style={{ fontSize: 28, color: "#555", marginTop: 8, minHeight: 40 }}>{stage === 2 ? typed(d, frame, 2, 20) : stage > 2 ? d : ""}{lab("설명", stage === 2)}</div>
      </div>
    </Win>
  );
};

// 페이지마다 다른 제목
export const PagesMeta: React.FC<{ dur: number }> = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const pages = [["메인", "강남 브런치 카페 Sunny Brunch"], ["메뉴", "에그베네딕트 · 팬케이크 메뉴"], ["예약", "주말 브런치 예약하기"]];
  return (
    <div style={{ display: "flex", gap: 18 }}>
      {pages.map(([p, t], i) => { const s = sp(frame, fps, i * 5, 11, 200); return (
        <div key={p} style={{ width: 270, background: "white", borderRadius: 22, boxShadow: shadow, overflow: "hidden", transform: `translateY(${interpolate(s, [0, 1], [120, 0])}px) rotate(${(i - 1) * 3}deg)`, opacity: s }}>
          <div style={{ background: PINK, color: "white", fontFamily: B, fontSize: 30, padding: "10px 18px 6px" }}>📄 {p}</div>
          <div style={{ padding: "16px 18px", fontFamily: B, fontSize: 28, color: "#1a0dab", minHeight: 110 }}>{t}</div>
          <div style={{ padding: "0 18px 18px", fontFamily: L, fontSize: 22, color: "#888" }}>제목 ✓ · 설명 ✓</div>
        </div>); })}
    </div>
  );
};

// 말풍선 질문들(챗GPT에 묻는 장면)
export const Bubbles: React.FC<{ dur: number; items: string[]; logo?: string }> = ({ items, logo }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <div style={{ width: 860, display: "flex", flexDirection: "column", gap: 18 }}>
      {logo ? <div style={{ display: "flex", alignItems: "center", gap: 14, transform: `scale(${sp(frame, fps, 0, 9, 230)})`, transformOrigin: "left" }}><Img src={staticFile(logo)} style={{ width: 80, height: 80, borderRadius: 20, background: "white" }} /><span style={{ fontFamily: B, fontSize: 40, color: INK }}>ChatGPT</span></div> : null}
      {items.map((t, i) => { const s = sp(frame, fps, 4 + i * 8, 11, 210); return (
        <div key={i} style={{ alignSelf: i % 2 ? "flex-start" : "flex-end", background: i % 2 ? "white" : PINK, color: i % 2 ? INK : "white", fontFamily: B, fontSize: 40, padding: "16px 28px 10px", borderRadius: 30, boxShadow: shadow,
          transform: `scale(${s}) translateX(${interpolate(s, [0, 1], [i % 2 ? -80 : 80, 0])}px)`, opacity: s }}>{t}</div>); })}
    </div>
  );
};

// 자주 묻는 질문 카드 (inSite면 홈페이지 안에 들어간 모습)
export const FAQ: React.FC<{ dur: number; inSite?: boolean }> = ({ inSite }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const qa = [["주차 되나요?", "건물 지하 2시간 무료예요"], ["예약 되나요?", "주말은 온라인 예약만 받아요"], ["몇 시 오픈?", "주말 9시, 평일 10시"]];
  const card = (
    <div style={{ width: inSite ? 760 : 820, background: "white", borderRadius: 24, boxShadow: inSite ? "none" : shadow, padding: "16px 26px", border: inSite ? `4px solid ${PINK}` : "none" }}>
      <div style={{ fontFamily: B, fontSize: 36, color: PINK }}>자주 묻는 질문</div>
      {qa.map(([q, a], i) => { const s = sp(frame, fps, 4 + i * 6, 12, 200); return (
        <div key={q} style={{ padding: "10px 0", borderTop: i ? "2px solid #f4e8ec" : "none", opacity: s, transform: `translateX(${interpolate(s, [0, 1], [40, 0])}px)` }}>
          <div style={{ fontFamily: B, fontSize: 32, color: INK }}>Q. {q}</div><div style={{ fontFamily: L, fontSize: 28, color: "#6b4a57", marginTop: 4 }}>A. {a}</div></div>); })}
    </div>);
  if (!inSite) return card;
  const s = sp(frame, fps, 0, 13, 150);
  return <Win url="my-brunch-cafe.com/faq" w={860} h={420}><div style={{ padding: 20, display: "flex", justifyContent: "center", transform: `translateY(${interpolate(s, [0, 1], [300, 0])}px)` }}>{card}</div></Win>;
};

// 파일 아이콘만 크게
export const FileIcon: React.FC<{ dur: number; name: string }> = ({ name }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = sp(frame, fps, 0, 8, 220);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${s}) rotate(${interpolate(s, [0, 1], [20, 0])}deg)` }}>
      <div style={{ width: 230, height: 290, background: "white", borderRadius: 26, boxShadow: shadow, position: "relative", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 120 }}>📄
        <div style={{ position: "absolute", right: 0, top: 0, width: 70, height: 70, background: "#f3d9e1", borderRadius: "0 26px 0 26px" }} /></div>
      <div style={{ marginTop: 22, fontFamily: "Wild", fontSize: 64, color: PINK }}>{name}</div>
    </div>
  );
};

// 내 홈페이지 + 병원 홈페이지 (stage 1이면 검색 1페이지 도장)
export const TwoSites: React.FC<{ dur: number; stage: number }> = ({ stage }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const sites = [["내 홈페이지", "linear-gradient(120deg,#ffb3cf,#c49bff)", "🙋‍♀️"], ["병원 홈페이지", "linear-gradient(120deg,#9fd8ff,#5fd3a5)", "🏥"]];
  return (
    <div style={{ display: "flex", gap: 30 }}>
      {sites.map(([t, bg, ic], i) => { const s = stage === 0 ? sp(frame, fps, i * 5, 11, 190) : 1; const st = stage >= 1 ? interpolate(frame - i * 5, [2, 8, 11, 14], [2.6, 0.92, 1.05, 1], clamp) : 0; return (
        <div key={t} style={{ position: "relative", transform: `scale(${s})`, opacity: s }}>
          <Win url={i ? "clinic.example" : "my.example"} w={400} h={260}><div style={{ height: "100%", background: bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontSize: 80 }}>{ic}</div><div style={{ fontFamily: B, fontSize: 36, color: "white" }}>{t}</div></div></Win>
          {stage >= 1 ? <div style={{ position: "absolute", right: -16, top: 40, display: "flex", gap: 6, transform: `scale(${st}) rotate(8deg)` }}>
            {["naver", "google"].map((l) => <Img key={l} src={staticFile(`logo/${l}.png`)} style={{ width: 70, height: 70, borderRadius: 16, background: "white", border: "4px solid white", boxShadow: shadow }} />)}</div> : null}
          {stage >= 1 ? <div style={{ position: "absolute", left: "50%", bottom: -30, transform: `translateX(-50%) scale(${st})`, background: PINK, color: "white", fontFamily: B, fontSize: 34, padding: "8px 22px 4px", borderRadius: 999, whiteSpace: "nowrap" }}>검색 노출 ✓</div> : null}
        </div>); })}
    </div>
  );
};

// 큰 알림 토스트(작업 완료 / 실패)
export const Toasts: React.FC<{ dur: number; items: [string, string, string][] }> = ({ items }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 820 }}>
      {items.map(([ic, t, c], i) => { const s = sp(frame, fps, 2 + i * 9, 10, 220); return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, background: "white", borderRadius: 26, padding: "20px 28px", boxShadow: shadow, borderLeft: `14px solid ${c}`,
          transform: `translateY(${interpolate(s, [0, 1], [140, 0])}px)`, opacity: s }}>
          <div style={{ fontSize: 56 }}>{ic}</div><div style={{ fontFamily: B, fontSize: 44, color: INK }}>{t}</div>
          <div style={{ marginLeft: "auto", fontFamily: L, fontSize: 26, color: "#999" }}>방금</div></div>); })}
    </div>
  );
};
// 권한 목록(경고)
export const Perms: React.FC<{ dur: number; items: string[] }> = ({ items }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <div style={{ width: 800, background: "white", borderRadius: 28, boxShadow: shadow, overflow: "hidden" }}>
      <div style={{ background: "#2a1a22", color: "white", fontFamily: B, fontSize: 36, padding: "16px 28px 12px" }}>🔑 이 모즈가 할 수 있는 일</div>
      {items.map((t, i) => { const s = sp(frame, fps, 3 + i * 5, 9, 230); return (
        <div key={t} style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 28px", borderTop: "2px solid #f4e8ec", transform: `translateX(${interpolate(s, [0, 1], [60, 0])}px)`, opacity: s }}>
          <span style={{ fontSize: 40 }}>⚠️</span><span style={{ fontFamily: B, fontSize: 40, color: INK }}>{t}</span></div>); })}
    </div>
  );
};
// 광고 카드가 화면 가득
const ADC = [["오늘만 50%", "#ff8fb4", "🛍️"], ["무료 체험", "#7fb8ff", "📱"], ["1+1", "#ffd166", "🧴"], ["첫 구매 쿠폰", "#5fd3a5", "🎁"], ["후기 3만", "#c49bff", "⭐"], ["당일 배송", "#ffb36b", "🚚"]];
export const AdWall: React.FC<{ dur: number; badge?: string; mark?: number[] }> = ({ badge, mark = [] }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <div style={{ position: "relative" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 170px)", gap: 12 }}>
        {Array.from({ length: 15 }).map((_, i) => { const [t, c, ic] = ADC[i % 6]; const s = sp(frame, fps, i * 1.2, 11, 240); const m = mark.includes(i); return (
          <div key={i} style={{ height: 150, borderRadius: 16, background: `linear-gradient(135deg, ${c}, #fff)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            transform: `scale(${s})`, border: m ? `6px solid ${PINK}` : "6px solid transparent", boxShadow: m ? "0 10px 30px rgba(242,69,127,0.45)" : "0 6px 14px rgba(80,20,40,0.12)", opacity: mark.length && !m ? 0.45 : 1 }}>
            <div style={{ fontSize: 48 }}>{ic}</div><div style={{ fontFamily: B, fontSize: 24, color: INK }}>{t}</div>
            {m ? <div style={{ fontFamily: B, fontSize: 18, color: "white", background: PINK, borderRadius: 8, padding: "2px 8px", marginTop: 4 }}>4개월째</div> : null}</div>); })}
      </div>
      {badge ? <div style={{ position: "absolute", right: -20, bottom: -30, background: PINK, color: "white", fontFamily: "Wild", fontSize: 60, padding: "6px 26px", borderRadius: 22, transform: `rotate(-4deg) scale(${sp(frame, fps, 14, 8, 240)})` }}>{badge}</div> : null}
    </div>
  );
};
// 캡처 → 클로드코드로 전달
export const Capture: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const flash = interpolate(frame, [6, 8, 14], [0, 1, 0], clamp);
  const fly = interpolate(frame, [14, Math.max(26, dur * 0.7)], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 50, position: "relative" }}>
      <div style={{ position: "relative", transform: `translate(${fly * 470}px, ${fly * 40}px) scale(${1 - fly * 0.55}) rotate(${fly * 8}deg)`, zIndex: 2 }}>
        <div style={{ width: 300, height: 360, borderRadius: 22, background: "linear-gradient(135deg,#ffd166,#fff)", boxShadow: shadow, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", border: "6px solid white" }}>
          <div style={{ fontSize: 120 }}>🧴</div><div style={{ fontFamily: B, fontSize: 40, color: INK }}>1+1 이벤트</div></div>
        <div style={{ position: "absolute", inset: 0, background: "white", opacity: flash, borderRadius: 22 }} />
        {frame > 6 && fly < 0.1 ? <div style={{ position: "absolute", top: -50, left: 80, fontSize: 50 }}>📸</div> : null}
      </div>
      <div style={{ width: 420, height: 360, borderRadius: 24, background: "#17171d", boxShadow: shadow, padding: 24, boxSizing: "border-box" }}>
        <div style={{ color: "#d97757", fontFamily: L, fontSize: 26 }}>✻ Claude Code</div>
        <div style={{ marginTop: 20, color: "white", fontFamily: L, fontSize: 30, opacity: fly > 0.95 ? 1 : 0 }}><span style={{ color: PINK }}>❯ </span>[이미지 1] 이 광고 분석해줘</div>
      </div>
    </div>
  );
};

// 두 로고 연결(플러그)
export const Connect: React.FC<{ dur: number; a: string; b: string }> = ({ dur, a: _a, b: _b, ...rest }: any) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const A = rest.left || _a, Bm = rest.right || _b;
  const p = interpolate(frame, [4, Math.max(14, dur * 0.6)], [0, 1], { ...clamp, easing: ease });
  const ok = sp(frame, fps, Math.max(16, dur * 0.65), 8, 240);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
      <Img src={staticFile(A)} style={{ width: 210, height: 210, borderRadius: 48, background: "white", boxShadow: shadow, transform: `translateX(${(1 - p) * -60}px)` }} />
      <div style={{ width: 300, height: 12, margin: "0 20px", background: `linear-gradient(90deg, ${PINK} ${p * 100}%, #f3d9e1 ${p * 100}%)`, borderRadius: 6, position: "relative" }}>
        <div style={{ position: "absolute", left: "50%", top: -50, transform: `translateX(-50%) scale(${ok})`, background: "#13804b", color: "white", fontFamily: B, fontSize: 34, padding: "8px 20px 4px", borderRadius: 999, whiteSpace: "nowrap" }}>연결 ✓</div></div>
      <Img src={staticFile(Bm)} style={{ width: 210, height: 210, borderRadius: 48, background: "white", boxShadow: shadow, transform: `translateX(${(1 - p) * 60}px)` }} />
    </div>
  );
};
// 승인 화면
export const Approve: React.FC<{ dur: number; app: string; img: string }> = ({ dur, app, img }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const press = Math.min(18, dur * 0.45); const ok = sp(frame, fps, press + 4, 8, 240);
  return (
    <Win url={`${app.toLowerCase()}.com/authorize`} w={760} h={400}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, paddingTop: 30 }}>
        <Img src={staticFile(img)} style={{ width: 100, height: 100, borderRadius: 24 }} />
        <div style={{ fontFamily: B, fontSize: 36, color: INK }}>Claude Code가 접근을 요청해요</div>
        {frame < press + 4 ? <div style={{ background: PINK, color: "white", fontFamily: B, fontSize: 40, padding: "14px 60px 8px", borderRadius: 16, transform: `scale(${interpolate(frame - press, [0, 3, 6], [1, 0.85, 1], clamp)})` }}>승인</div>
          : <div style={{ color: "#13804b", fontFamily: "Wild", fontSize: 64, transform: `scale(${ok})` }}>연결 끝 ✓</div>}
      </div>
    </Win>
  );
};
// 로고 줄: 차례로 켜지며 체크
export const LogoRow: React.FC<{ dur: number; imgs: [string, string][] }> = ({ dur, imgs }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const step = Math.max(4, Math.min(10, (dur * 0.7) / imgs.length));
  return (
    <div style={{ display: "flex", gap: 34 }}>
      {imgs.map(([im, t], i) => { const s = sp(frame, fps, 2 + i * step, 8, 230); const c = sp(frame, fps, 8 + i * step, 9, 260); return (
        <div key={t} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, transform: `scale(${s}) rotate(${interpolate(s, [0, 1], [-20, 0])}deg)` }}>
          <div style={{ position: "relative" }}>
            <Img src={staticFile(im)} style={{ width: 200, height: 200, borderRadius: 46, background: "white", border: "8px solid white", boxShadow: shadow }} />
            <div style={{ position: "absolute", right: -14, top: -14, width: 62, height: 62, borderRadius: 31, background: PINK, color: "white", fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${c})` }}>✓</div></div>
          <div style={{ fontFamily: B, fontSize: 36, color: INK }}>{t}</div>
        </div>); })}
    </div>
  );
};
// 채널마다 다른 규격(세로·정사각·가로)
export const Formats: React.FC<{ dur: number }> = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const f = [["logo/instagram.png", "릴스 9:16", 180, 320], ["logo/threads.png", "피드 1:1", 260, 260], ["logo/youtube.png", "유튜브 16:9", 380, 214]];
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 30 }}>
      {f.map(([im, t, w, h], i) => { const s = sp(frame, fps, i * 6, 10, 210); return (
        <div key={t as string} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, transform: `translateY(${interpolate(s, [0, 1], [120, 0])}px)`, opacity: s }}>
          <div style={{ width: w as number, height: h as number, borderRadius: 20, background: "linear-gradient(135deg,#ffb3cf,#c49bff)", border: "6px solid white", boxShadow: shadow, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Img src={staticFile(im as string)} style={{ width: 80, height: 80, borderRadius: 20 }} /></div>
          <div style={{ fontFamily: B, fontSize: 32, color: INK }}>{t}</div>
        </div>); })}
    </div>
  );
};

// 토큰 막대: 대화 수만큼 블록이 쌓이고, 질문 하나가 앞 대화를 전부 다시 읽음
export const TokenBar: React.FC<{ dur: number; n: number; note: string; hot?: boolean }> = ({ n, note, hot }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const scan = interpolate(frame, [Math.min(10, n * 1.5), Math.min(30, n * 3)], [0, 1], clamp);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <div style={{ display: "flex", gap: 8, padding: 18, background: "white", borderRadius: 24, boxShadow: shadow, position: "relative" }}>
        {Array.from({ length: n }).map((_, i) => { const s = sp(frame, fps, i * 1.5, 11, 260); const lit = i / n < scan; return (
          <div key={i} style={{ width: Math.min(70, 760 / n), height: 120, borderRadius: 12, background: lit ? (hot ? "#e5332a" : PINK) : "#f3d9e1", transform: `scaleY(${s})` }} />); })}
      </div>
      <div style={{ fontFamily: "Wild", fontSize: 64, color: hot ? "#e5332a" : INK }}>{note}</div>
    </div>
  );
};

// 실제 화면 녹화 클립(브라우저 창 틀 안, 장면 길이에 맞춰 배속)
export const RecClip: React.FC<{ dur: number; src: string; url: string; w?: number; clipLen?: number }> = ({ dur, src, url, w = 900, clipLen = 2.4 }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = sp(frame, fps, 0, 14, 150);
  const rate = Math.min(2.5, Math.max(0.6, clipLen / Math.max(0.3, dur / 30)));
  return (
    <div style={{ width: w, borderRadius: 22, overflow: "hidden", background: "white", boxShadow: shadow, transform: `perspective(1400px) rotateX(${interpolate(s, [0, 1], [16, 0])}deg) scale(${interpolate(s, [0, 1], [0.85, 1])})`, opacity: Math.min(1, s * 2) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "10px 16px", background: "#f1eef0" }}><Dots />
        <div style={{ marginLeft: 12, flex: 1, background: "white", borderRadius: 10, padding: "5px 14px", fontSize: 20, color: "#6b5a62", fontFamily: L }}>{url}</div>
        <div style={{ background: PINK, color: "white", fontFamily: B, fontSize: 18, padding: "3px 10px 0", borderRadius: 6 }}>실제 화면</div></div>
      <OffthreadVideo src={staticFile(src)} muted playbackRate={rate} style={{ width: w, display: "block" }} />
    </div>
  );
};
