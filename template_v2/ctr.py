import json,sys,subprocess,re,wave,struct
from faster_whisper import WhisperModel
import numpy as np
m=WhisperModel("medium",device="cpu",compute_type="int8",cpu_threads=5)
P="클로드코드, 클로드, 하이퍼프레임, 리모션, 블렌더, MCP, 매님, 알고리즘 아트, 오픈몽타주, 서치어드바이저, 서치콘솔, 사이트맵, 모즈, 메타 광고 라이브러리, 업리카, 레코들리, 슈파베이스, 오마이클로드코드, 슈퍼파워, 캔바, 노션, 포니테일, 옴니라우트, 그래피파이, 오픈슬라이드"
for n in sys.argv[1:]:
    r=subprocess.run(["ffmpeg","-i",f"{n}.wav","-af","silencedetect=n=-42dB:d=0.2","-f","null","-"],capture_output=True,text=True).stderr
    st=[float(x) for x in re.findall(r"silence_start: ([\d.]+)",r)]; en=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",r)]
    w=wave.open(f"{n}.wav"); sr=w.getframerate(); audio=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
    dur=len(audio)/sr
    sp=[];prev=0
    for a,b in zip(st,en+[dur]):
        if a-prev>0.12: sp.append((prev,a))
        prev=b
    if dur-prev>0.12: sp.append((prev,dur))
    # 0.35초 이내로 붙은 조각은 합쳐서 전사(문맥), 자르기는 나중에 원래 조각 단위로
    groups=[]
    for a,b in sp:
        if groups and a-groups[-1][1]<0.6: groups[-1][1]=b; groups[-1][2].append((a,b))
        else: groups.append([a,b,[(a,b)]])
    out=[]
    with open(f"{n}.chunks.txt","w") as f:
        for gi,(a,b,parts) in enumerate(groups):
            s0=max(0,a-0.25); clip=audio[int(s0*sr):int((b+0.25)*sr)]
            segs,_=m.transcribe(clip,language="ko",word_timestamps=True,beam_size=5,vad_filter=False,initial_prompt=P,condition_on_previous_text=False)
            ws=[{"s":round(x.start+s0,2),"e":round(x.end+s0,2),"w":x.word} for s in segs for x in s.words]
            t="".join(x["w"] for x in ws).strip()
            out.append({"i":gi,"a":round(a,2),"b":round(b,2),"parts":[(round(x,2),round(y,2)) for x,y in parts],"t":t,"words":ws})
            f.write(f"[{gi}] {a:7.2f}-{b:7.2f} {t}\n"); f.flush()
    json.dump(out,open(f"{n}.chunks.json","w"),ensure_ascii=False,indent=0)
