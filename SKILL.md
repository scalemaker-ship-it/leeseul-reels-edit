---
name: 이슬-릴스편집
description: >-
  @ai_leeseul 이슬 토킹헤드 릴스(세로 1080×1920) 편집. 촬영본 1개 + 화면녹화 B롤 →
  무음·버벅임 공격적 컷 → 1.05배속 → 조선굴림체 흰 박스 자막(입술 아래) → B롤은 자막 아래 카드 →
  리모션 애니메이션(줌 펀치·키워드 스티커·예시 작업물 상단 팝업·마지막 CTA 인포그래픽) →
  효과음은 대사 주요 포인트에만. 트리거 예 — "릴스 편집해줘", "이 영상 릴스로 편집",
  "방금 찍은 거 편집해줘", "이슬 릴스 편집", "B롤 넣어서 편집해줘", "자막 넣고 무음 잘라줘".
  유튜브 롱폼 편집(scalemaker-yt), 쇼핑쇼츠(쇼핑쇼츠)와는 별개.
---

# 이슬 릴스 편집

기준 작업 = 2026-10-08 클로드코드 편집 릴스(`reels/claude-edit/`, 애니메이션 다양화·자막 아래 배치 기준) · 2026-10-02 `/rc` 릴스 (`~/Desktop/kim/scalemaker_yt/reels/rc/`, 최종 v6 → 사용자가 음악 넣어 `rc_최종본.mp4`).
템플릿 = 이 폴더 `template/` (transcribe.py · prep_remotion.py · Reel.tsx/Root.tsx/index.ts · 효과음 wav).

## 확정 규격 (사용자 피드백으로 고정된 것)

| 항목 | 규격 |
|---|---|
| 캔버스 | 1080×1920, 30fps, 메인 720×1280 등은 lanczos 업스케일 |
| 무음 컷 | **공격적**: silencedetect `-33dB d=0.2` → 0.2초 이상 쉼은 문장 안이라도 삭제, 앞뒤 여유 0.05초. 시작 전 잡음(클릭 등)도 제거. 원본이 작게 녹음됐으면(평균 -40dB 이하) 기준을 -40dB로 낮추고 loudnorm -16 LUFS |
| **문장 끝 살리기** | ~니다·~세요·~요 같은 **문장 끝 꼬리음은 절대 자르지 않는다**(2026-10-08 피드백). 꼬리음은 작아서 무음으로 잡히므로, 문장 끝 구간은 Whisper 마지막 단어 끝 +0.1초까지 살린다(다음 구간 직전까지). 렌더 후 재전사로 끝음 확인 |
| 버벅임 | 같은 문장 2~3번 → **마지막 테이크만**. "폰… 으… 폰으로"처럼 말 시작 더듬음도 앞부분 컷 |
| 속도 | 영상·음성 **1.05배** (`setpts=PTS/1.05`, `atempo=1.05`) |
| 자막 | **조선굴림체**(`~/Library/Fonts/ChosunGu.TTF`) 자간 -1, 흰 사각 박스+검정 글씨, **한 줄씩**, 64px(긴 줄 자동 축소). 위치 = **입술이 보이게 턱 아래 y≈1300**. **등장 애니메이션 없음** |
| 자막 교정 | Whisper 오인식 교정(예: "영상 편지"→"영상 편집", "알씨"→"/rc"). 실제 발화와 다른 대본 문구는 자막에 넣지 않음 |
| 상단 타이틀 | **넣지 않음** — 사용자가 따로 넣는다. **화면 상단엔 아무 그래픽도 넣지 않는다**(2026-10-08) |
| 그래픽 위치 | **모든 그래픽(스티커·팝업·카드·B롤)은 자막 아래**(y≈1374~) |
| 애니메이션 다양성 | 등장 방식을 매번 다르게(2026-10-08): 진행바 채우기·숫자 카운트업(블러→선명)·칩마다 다른 진입(낙하/측면/3D 플립/상승)·흔들리는 스톱워치·도장 찍기·REC 배지+타자 효과·와이프로 펼쳐지는 터미널·3D 플립 CTA 카드 등. 같은 스프링 올라오기 반복 금지 |
| B롤 | 화면녹화는 **자막 바로 아래 카드**(둥근 모서리·그림자, 스프링으로 올라옴), 인물 가리지 않음. 가로 녹화 폭 760, 세로 폰 녹화 폭 480(앱 영역 크롭). 긴 녹화는 대사 길이에 맞춰 배속 |
| 예시 작업물 | "보고서/이미지/영상" 같은 나열 대사엔 **자막 아래에 예시를 하나씩** 띄웠다 사라지게 + 각각 **클릭 효과음**. 보라 라벨 칩 |
| 키워드 강조 | 핵심 명령어(예 `/rc`)에 보라 그라데이션 큰 스티커(자막 아래) + 줌 펀치(1.08) |
| 마지막 CTA | "댓글에 ○○ 남기면 보내드려요" 구간에 자막 아래 **정리본 미리보기 인포그래픽**(헤더+단계 체크리스트) + "💬 키워드" 노란 말풍선(팝 효과음, 자막 안 가리게 카드 오른쪽 아래) |
| 효과음 | **모든 장면 X — 대사 주요 포인트에만**: 첫마디 휙 / 핵심 키워드 띵 / 입력·클릭 대사 키클릭 / B롤 등장 휙 / "바로 이어집니다"류 팝 / 마지막 CTA 띵. 음악은 사용자가 따로 넣음 |
| 예시 소재 | 실제 거래처 자료 금지 → **가상 예시**로(예: 가상 "용산 치과" 주간보고). 이미지 예시는 gen.sh로 생성 |
| 얼굴 | 모자이크된 사진·영상 쓰지 않기 |

## 절차

1. 소스 복사: 작업폴더 `~/Desktop/kim/scalemaker_yt/reels/<주제>/` 에 main.mp4, broll_*.mp4 (임시폴더 `/var/folders/...` 녹화는 사라지므로 즉시 복사).
2. 전사: `template/transcribe.py` (faster-whisper medium, word_timestamps, initial_prompt에 고유명사). → words.json
3. 컷 설계: words.json + silencedetect로 `KEEP` 구간(원본 시각) 작성 — 반복 테이크 제외, 0.2초 쉼 분할. `SUBS`(원본 시각, 교정 표기)와 B롤 구간 지정.
4. `template/prep_remotion.py` 를 복사해 KEEP/SUBS/B롤 trim 값 수정 → 실행: 컷 이어붙이기 + 1.05배 + B롤 클립 + `rm/public/data.json`(1.05 반영 시각, `to_out`은 잘린 시각을 다음 구간 시작에 붙임).
5. 리모션: `rm/` 에 template의 Reel.tsx/Root.tsx/index.ts/package.json, `node_modules`는 `../../../slides_remotion/node_modules` 심볼릭 링크, tsconfig는 slides_remotion 것 + `resolveJsonModule`. 폰트(ChosunGu.ttf)·효과음·예시 소재를 `public/`에.
   `npx remotion render src/index.ts Reel out/<이름>.mp4 --concurrency=6`
6. 검수: 주요 시점 프레임 캡처 시트로 확인(자막이 입술·카드와 안 겹치는지, 팝업·말풍선이 자막 가리는지). ffmpeg에 libass/drawtext 없음 → 텍스트는 리모션(또는 PIL PNG).
7. 결과: `~/Downloads/릴스_<주제>_편집본_vN.mp4` 로 복사 후 `open`. 수정은 버전 올려서.

## 업로드·DM
- 업로드는 `insta-upload` 스킬(Zernio). 게시 전 캡션·계정·미디어 확인받기.
- 댓글 키워드 → DM은 Zernio `/comment-automations`(postId·keywords·commentReply·dmMessage). **인스타는 2026-08 말부터 비팔로워에게 버튼 DM을 거부**(그 댓글의 DM 기회 소진) → 링크는 DM 본문에. 누락 보정 = `~/cardnews-daily/daily/dm_watch.py`(launchd 5분, 활성 자동화 전부 대상).
- **고정 링크: 스케일메이커 카톡방 https://open.kakao.com/o/gysn1xQh 는 항상 DM에 포함** ("AI 궁금한 내용이 있다면 스케일메이커 카톡방으로 들어오세요!"). 정리본은 scalemaker.co/guide/<slug> 공개 페이지로.
- 첫 사례: /rc 릴스 https://www.instagram.com/reel/Dd_0rlVk9td/ · Zernio post 6abfcf8ad4313f2e31532c4d · 자동화 6abfcf97686617f68405490a(키워드 rc/RC/Rc/알씨) · 정리본 scalemaker.co/guide/claude-code-mobile
