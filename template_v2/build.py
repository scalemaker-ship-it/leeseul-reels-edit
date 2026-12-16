# 사용법: python3 build.py e1   (eps/e1.py 의 설정으로 rm/public/e1/base.mp4 + data.json 생성)
import json, subprocess, os, sys, importlib.util, re
EP = sys.argv[1]
spec = importlib.util.spec_from_file_location("ep", f"eps/{EP}.py"); E = importlib.util.module_from_spec(spec); spec.loader.exec_module(E)
SRC = f"raw/{E.SRC}"
CH = json.load(open(f"{SRC}.chunks.json"))
SP = getattr(E, "SPEED", 1.2)  # 2026-10-16: 1편 1.1배 → 나머지 1.2배 (사용자 요청)
ENDS = ("요", "다", "죠", "세요", "니다", "!", ".", "?", "고", "면", "데", "서")

def norm(x):
    return x if isinstance(x, tuple) else ("c", x)

# 1) KEEP: 청크(말 덩어리) 단위로 고르고, 청크 안 0.2초+ 쉼은 잘라낸다(silencedetect 조각 단위)
spans = []  # (a, b, chunk_idx)
for k in E.KEEP:
    if isinstance(k, int):
        c = CH[k]; parts = c["parts"]
        for j, (a, b) in enumerate(parts):
            spans.append([a, b, k, j == len(parts) - 1])
    else:  # (chunk, a, b) 청크 일부만 (더듬은 앞부분 컷 등)
        ci, a0, b0 = k; c = CH[ci]
        for j, (a, b) in enumerate(c["parts"]):
            a1, b1 = max(a, a0), min(b, b0)
            if b1 - a1 > 0.05: spans.append([a1, b1, ci, b0 >= c["b"] - 0.01 and j == len(c["parts"]) - 1])
spans.sort()
# 더 촘촘한 무음 컷: 0.15초 이상 쉼(-40dB)은 말 덩어리 안이라도 잘라낸다
_r = subprocess.run(["ffmpeg", "-i", f"{SRC}.wav", "-af", "silencedetect=n=-40dB:d=0.15", "-f", "null", "-"], capture_output=True, text=True).stderr
SIL = list(zip([float(x) for x in re.findall(r"silence_start: ([\d.]+)", _r)], [float(x) for x in re.findall(r"silence_end: ([\d.]+)", _r)]))
fine = []
for a, b, ci, last in spans:
    pieces = [[a, b]]
    for s0, s1 in SIL:  # 무음 구간을 빼기(구간 앞뒤에 걸친 무음도 잘라냄)
        nxt_p = []
        for x, y in pieces:
            if s1 <= x or s0 >= y: nxt_p.append([x, y]); continue
            if s0 > x: nxt_p.append([x, s0])
            if s1 < y: nxt_p.append([s1, y])
        pieces = nxt_p
    for k, (x, y) in enumerate(pieces):
        fine.append([x, y, ci, last and k == len(pieces) - 1])
spans = [x for x in fine if x[1] - x[0] > 0.06]
allsp = sorted([p for c in CH for p in c["parts"]])
KEEP = []
for a, b, ci, last in spans:
    nxt = min([x for x, _ in allsp if x > b + 0.01] + [9999])
    prv = max([y for _, y in allsp if y < a - 0.01] + [0])
    tail = 0.15 if last else 0.04  # 문장 끝 꼬리음은 살리되 짧게(쉼이 길어 보이지 않게)
    a2 = max(a - 0.04, prv + 0.03)
    b2 = min(b + tail, nxt - 0.05)
    if KEEP and a2 < KEEP[-1][1]: a2 = KEEP[-1][1]
    KEEP.append((round(a2, 3), round(b2, 3)))

# 에너지 기준으로 구간 앞뒤 무음을 한 번 더 깎는다(문장 사이 쉼 최소화, 꼬리음은 소음바닥+8dB 까지만 살림)
import wave, numpy as np
_w = wave.open(f"{SRC}.wav"); _sr = _w.getframerate()
_x = np.frombuffer(_w.readframes(_w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
_hop = _sr // 100
_db = 20 * np.log10(np.sqrt(np.mean(_x[: len(_x) // _hop * _hop].reshape(-1, _hop) ** 2, axis=1)) + 1e-9)
_floor = float(np.percentile(_db, 15))
THR = max(_floor + 12, -44); THR_T = max(_floor + 14, -46)  # 꼬리음 기준(소음바닥보다 확실히 큰 소리까지만)
def _trim(a, b):
    i0, i1 = int(a * 100), int(b * 100)
    seg = _db[i0:i1]
    on = np.where(seg > THR)[0]
    if len(on) == 0: return None
    a2 = (i0 + on[0]) / 100 - 0.015
    j1 = min(len(_db), i1 + 12)
    tl = np.where(_db[i0:j1] > THR_T)[0]
    b2 = min((i0 + tl[-1]) / 100 + 0.02, b + 0.06) if len(tl) else b
    return (round(max(a, a2), 3), round(max(b2, a2 + 0.05), 3))
_k = []
for a, b in KEEP:
    t = _trim(a, b)
    if not t: continue
    # 구간 안에서도 0.15초 이상 소리 없는 곳(에너지 < THR)은 잘라낸다
    i0, i1 = int(t[0] * 100), int(t[1] * 100)
    lo = _db[i0:i1] <= THR
    cuts = []; k = 0
    while k < len(lo):
        if lo[k]:
            j = k
            while j < len(lo) and lo[j]: j += 1
            if j - k >= 15 and k > 3 and j < len(lo) - 3: cuts.append(((i0 + k) / 100 + 0.04, (i0 + j) / 100 - 0.02))
            k = j
        else: k += 1
    cur = t[0]
    for c0, c1 in cuts: _k.append((cur, round(c0, 3))); cur = round(c1, 3)
    _k.append((cur, t[1]))
_k = [x for x in _k if x[1] - x[0] > 0.04 and _db[int(x[0] * 100):int(x[1] * 100) + 1].max() > -36]  # 잡음 조각(최대 -36dB 미만) 버림
for i in range(1, len(_k)):
    if _k[i][0] < _k[i - 1][1]: _k[i] = (_k[i - 1][1], max(_k[i][1], _k[i - 1][1] + 0.04))
KEEP = _k
print("noise floor", round(_floor, 1), "thr", round(THR, 1))

def to_out(t):
    off = 0
    for a, b in KEEP:
        if t < a: return off
        if t <= b: return off + (t - a)
        off += b - a
    return off
T = lambda t: round(to_out(t) / SP, 3)
total = sum(b - a for a, b in KEEP)

# 2) 자막: 청크 텍스트를 '|'로 나눈 줄마다, 위스퍼 단어 글자수 비율로 시간 분배
def chunk_lines(ci, text, a_lim=None):
    import re as _re
    c = CH[ci]; ws = [w for w in c["words"] if a_lim is None or w["e"] > a_lim + 0.1]
    lines = text.split("|")
    if not ws: return [(c["a"], c["b"], text.replace("|", " "))]
    cnt = lambda x: len(_re.sub(r"[\s*,.!?'\"…·]", "", x))  # 강조표시·문장부호 빼고 글자 수
    tot = sum(cnt(l) for l in lines) or 1
    wl = [cnt(w["w"]) for w in ws]; wtot = sum(wl) or 1
    cum = [0]
    for n in wl: cum.append(cum[-1] + n)
    out = []; acc = 0; start = max(ws[0]["s"], a_lim) if a_lim else ws[0]["s"]; prev_k = 0
    for i, l in enumerate(lines):
        acc += cnt(l)
        if i == len(lines) - 1:
            endt = max(ws[-1]["e"], c["b"])
        else:
            tgt = acc / tot * wtot
            k = min(range(prev_k + 1, len(ws)), key=lambda j: abs(cum[j] - tgt)) if prev_k + 1 < len(ws) else len(ws) - 1
            endt = ws[k]["s"]; prev_k = k  # 다음 줄 첫 단어 시작에서 끊음
        out.append((start, endt, l)); start = endt
    return out

subs = []
for s in E.SUBS:
    if isinstance(s[0], tuple):  # ((원본 시작, 끝), "줄1|줄2") 직접 지정 — 글자수 비율로 나눔
        (a0, b0), text = s[0], s[1]; ls = text.split("|"); tot = sum(len(x) for x in ls); acc = a0
        for l in ls:
            e = acc + (b0 - a0) * len(l) / tot; subs.append({"a": T(acc), "b": T(e), "t": l}); acc = e
        continue
    ci, text = s[0], s[1]
    a_lim = s[2] if len(s) > 2 else None
    for a, b, l in chunk_lines(ci, text, a_lim):
        subs.append({"a": T(a), "b": T(b), "t": l})
for i in range(len(subs) - 1):  # 자막 사이 빈틈 없애기(잘린 쉼 때문에 생기는 깜빡임)
    if subs[i + 1]["a"] - subs[i]["b"] < 0.35: subs[i]["b"] = subs[i + 1]["a"]

def ca(ci):
    if isinstance(ci, tuple): return subs[ci[1]]["a"]  # ("s", 자막 번호)
    return T(CH[ci]["a"]) if isinstance(ci, int) else T(ci)
def cb(ci):
    if isinstance(ci, tuple): return subs[ci[1]]["b"]
    return T(CH[ci]["b"] + 0.2) if isinstance(ci, int) else T(ci)
scenes = []
for s in E.SCENES:
    d = dict(s); a = d.pop("from"); b = d.pop("to")
    d["a"] = ca(a); d["b"] = cb(b)
    for key in ("at",):
        if key in d: d[key] = [round((ca(x) - d["a"]) * 30) for x in d[key]]
    scenes.append(d)
scenes.sort(key=lambda x: x["a"])
# 장면 시작 효과음: 지정 없으면 돌려가며 다양하게
ROT = ["sfx/swipe_card.wav", "sfx/pop_soap.wav", "sfx/whoosh_short.wav", "sfx/click_ui.wav", "sfx/swipe_paper.wav", "sfx/pop_bubble.wav", "sfx/drop_switch.wav", "sfx/notify_hint.wav"]
for i, sc in enumerate(scenes):
    if "sfx0" not in sc and getattr(E, "SCENE_SFX", False): sc["sfx0"] = ROT[i % len(ROT)]
    if "sfx0" in sc: sc["sfx0"] = sc["sfx0"].replace("sfx/", "")  # A 컴포넌트가 sfx/ 를 붙임
for i in range(len(scenes) - 1):
    if scenes[i + 1]["a"] - scenes[i]["b"] < 0.6: scenes[i]["b"] = scenes[i + 1]["a"]

cta = dict(E.CTA); cta["a"] = ca(cta.pop("from")); cta["at"] = ca(cta["at"]); cta["b"] = round(total / SP, 3)
data = {"total": round(total / SP + 0.4, 3), "faceTop": E.FACE_TOP, "subs": subs, "scenes": scenes,
        "sent": [ca(x) for x in E.SENT], "early": [ca(x) for x in E.EARLY],
        "sfx": [{"at": ca(x[0]), "src": x[1], "vol": x[2], **({"len": x[3]} if len(x) > 3 else {})} for x in E.SFX],
        "cta": cta}
if getattr(E, "AD", None): data["ad"] = E.AD
# 훅 강조: 집중선(자막 번호 시작 시각), 키워드 스티커(자막 번호 구간)
data["layout"] = getattr(E, "LAYOUT", "split")
data["kwStyle"] = getattr(E, "KW_STYLE", "rect_below")  # 2026-10-16 사용자: 모든 편 키워드 스티커는 자막 아래 직사각형
data["burst"] = [subs[i]["a"] for i in getattr(E, "BURST", [])]
data["kw"] = [{"a": subs[a]["a"], "b": subs[b]["b"], "t": t} for a, b, t in getattr(E, "HOOK_KW", [])]
# 로고 스티커: 유지 구간 안에서 키워드가 나오는 단어 시각
ST = getattr(E, "STICKERS", {})
if ST:
    kept_c = set(k if isinstance(k, int) else k[0] for k in E.KEEP)
    stk = []
    for ci in sorted(kept_c):
        for w in CH[ci]["words"]:
            for key, img in ST.items():
                if key in w["w"] and any(a <= (w["s"] + w["e"]) / 2 <= b for a, b in KEEP):
                    t = T(w["s"]); same = [x for x in stk if abs(x["at"] - t) < 1.2]
                    if not any(x["img"] == img for x in same): stk.append({"at": t, "img": img, "slot": len(same), "sfx": ["sfx/qping.wav", "sfx/pang.wav", "sfx/boing.wav"][len(stk) % 3]})
    logo_sc = [x for x in scenes if x.get("demo") == "logo"]
    stk = [k for k in stk if not any(x["a"] - 0.2 <= k["at"] < x["b"] and x.get("img") == k["img"] for x in logo_sc)]
    row_sc = [x for x in scenes if x.get("demo") == "logorow"]  # 로고 줄 장면에 이미 보이는 로고는 스티커 생략
    stk = [k for k in stk if not any(x["a"] - 0.2 <= k["at"] < x["b"] and k["img"] in [m[0] for m in x["imgs"]] for x in row_sc)]
    rec_sc = [x for x in scenes if x.get("demo") == "rec"]  # 실제 녹화 화면 위에는 스티커 안 띄움
    stk = [k for k in stk if not any(x["a"] - 0.2 <= k["at"] < x["b"] for x in rec_sc)]
    data["stickers"] = sorted(stk, key=lambda x: x["at"])

# 3) 영상: 컷 이어붙이기 → 1080x1920 → 1.1배 → 음량 맞춤
out = f"rm/public/{EP}"; os.makedirs(out, exist_ok=True)
fc = "".join(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={b-a-0.012:.3f}:d=0.012[a{i}];" for i, (a, b) in enumerate(KEEP))
fc += "".join(f"[v{i}][a{i}]" for i in range(len(KEEP))) + f"concat=n={len(KEEP)}:v=1:a=1[cv][ca];"
fc += f"[cv]scale=1080:1920:flags=lanczos,fps=30,setpts=PTS/{SP}[v];[ca]atempo={SP},highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[a]"
if "--nov" not in sys.argv:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{SRC}.mp4", "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
                    "-c:v", "libx264", "-crf", "17", "-preset", "fast", "-c:a", "aac", "-b:a", "192k", f"{out}/base.mp4"], check=True)
json.dump(data, open(f"{out}/data.json", "w"), ensure_ascii=False, indent=1)
print(EP, "total", data["total"], "keep", len(KEEP))
for s in subs: print(f"  {s['a']:6.2f}-{s['b']:6.2f} {s['t']}")
for s in scenes: print(f"  [{s['type']}] {s['a']:6.2f}-{s['b']:6.2f}")
