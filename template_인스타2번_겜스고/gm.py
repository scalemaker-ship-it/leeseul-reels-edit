# 겜스고(GamsGo) 광고 릴스 (2026-12-12). 원본 = 드라이브 v14044g50000dcdt8avog65oj58sv3e0.mp4
# 편집 스타일 = 참고 릴스 instagram.com/reel/DgeiMhrhoj1 (연회색 배경, 흰 박스 섹션 제목, 브라우저 카드, 검정/파랑 박스 자막)
# 렌더 컴포넌트 = rm/src/GReel.tsx (핑크 Reel.tsx 와 별개). 겜스고 화면 = 사용자 촬영본 IMG_0003~0007 (broll/gm_3~7.MOV → rm/public/gm/g*.mp4)
SRC = "gm"; FACE_TOP = 560
# 0번 덩어리에 쉼(대본 보며 멈춤)이 길게 섞여 있어 문장 단위로 직접 지정. 제미나이 가격 문장은 3번 반복 → 마지막(76.8~) 테이크만
KEEP = [(0, 0.8, 10.3), (0, 20.9, 23.5), (0, 24.55, 27.8), (0, 36.3, 41.5), (0, 44.9, 49.6), (0, 53.2, 56.1), 1, (3, 98.6, 104.1), (5, 116.4, 127.6)]
SUBS = [
 ((0.9, 3.4), "아직도 구독료|제값 주고 쓰세요?"),                       # 0 1
 ((4.2, 6.8), "저는 *챗GPT, 클로드*|*제미나이*까지 쓰는데요"),            # 2 3
 ((7.2, 10.2), "이거 하나 쓰고|구독료 *반값 이상* 아꼈습니다"),           # 4 5
 ((21.0, 23.3), "바로 *겜스고*라는|사이트인데요"),                         # 6 7
 ((24.6, 27.7), "쓰던 구독을|정가보다 *훨씬 싸게*|쓸 수 있어요"),          # 8 9 10
 ((36.4, 41.4), "챗GPT는|*29,000원*짜리를|*7,000원*에|사용해 보실 수 있고"),   # 11~14
 ((45.0, 49.5), "클로드도|*29,000원*짜리를|*12,000원대*에|사용해 볼 수 있고요"),  # 15~18
 ((53.3, 56.0), "*제미나이 프로*도|이번에 새로 나와서"),                   # 19 20
 ((76.9, 81.4), "월 *29,000원*짜리를|*11,000원대*에|본인 계정 그대로|쓰실 수 있어요"),  # 21~24
 ((82.0, 86.6), "심지어 *캡컷*이랑|*듀오링고, 수노*도|저렴하게 구독할 수 있어요"),  # 25 26 27
 ((98.7, 104.0), "이거 *VPN*이나|*해외카드* 없이|국내에서 쓰던 방식 그대로|결제하면 되는데"),  # 28~31
 ((116.7, 119.6), "추가로 *할인받는 코드*도|있거든요?"),                   # 32 33
 ((120.8, 125.6), "댓글에 '*겜스고*' 남겨주시면|사이트랑 *할인코드*|바로 보내드릴게요"),  # 34 35 36
]
TAIL_PAD = 0.08; END_PAD = 0.8
AD = "유료광고 포함"
S = lambda i: ("s", i)
def sc(a, b, **k): return dict(**{"from": S(a), "to": S(b)}, **k)
# 섹션 제목(위 흰 박스). *단어* = 파랑
HEADERS = [
 dict(**{"from": S(0), "to": S(5)}, t="내 AI *구독료*"),
 dict(**{"from": S(6), "to": S(10)}, t="*겜스고* GamsGo"),
 dict(**{"from": S(11), "to": S(14)}, t="챗GPT *7,000원*"),
 dict(**{"from": S(15), "to": S(18)}, t="클로드 *12,000원대*"),
 dict(**{"from": S(19), "to": S(24)}, t="제미나이 프로 *11,000원대*"),
 dict(**{"from": S(25), "to": S(27)}, t="캡컷, 듀오링고, *수노*"),
 dict(**{"from": S(28), "to": S(31)}, t="VPN, 해외카드 *없이*"),
 dict(**{"from": S(32), "to": S(33)}, t="추가 *할인 코드*"),
 dict(**{"from": S(34), "to": S(36)}, t="댓글 '*겜스고*'"),
]
# 장면: mode = split(카드 + 아래 얼굴) / panel(카드만, 얼굴 없음). 장면 없는 줄 = 얼굴 전체
# 2026-12-12 사용자: 화면 장면은 세로 9:16 원본(p*.mp4)으로 창 거의 전체, 영상 위 형광펜 표시 없음(hl 무시)
# 2026-12-12 사용자: 챗GPT, 클로드 가격 말할 때 앱 아이콘(clip=icon 스티커, price=img)
SCENES = [
 sc(0, 1, mode="split", type="bill", url="구독 결제 내역", label="정가", sfx0="pop_bubble.wav"),
 sc(2, 3, mode="split", type="logos", url="내 AI 구독", label="3개", imgs=["logo/chatgpt.png", "logo/claude.png", "logo/gemini.png"], names=["챗GPT", "클로드", "제미나이"], sfx0="pop_bubble.wav"),
 sc(5, 5, mode="split", type="bars", url="한 달 구독료", label="정가 vs 겜스고", sfx0="correct_ding.wav"),
 sc(6, 7, mode="panel", type="clip", src="gm/p3.mp4", url="google.com", label="실제 화면", start=3.6, clipLen=4.2, hl=[[0.02, 0.2, 0.6, 0.2, 0.45]], sfx0="click_ui.wav"),
 sc(8, 10, mode="panel", type="clip", src="gm/p4.mp4", url="gamsgo.com", label="실제 화면", clipLen=10.5, sfx0="swipe_card.wav"),
 sc(11, 12, mode="panel", type="clip", src="gm/p5c.mp4", url="gamsgo.com", label="챗GPT", icon="logo/chatgpt.png", clipLen=3.8, hl=[[0.24, 0.2, 0.45, 0.25, 0.3]], sfx0="click_ui.wav"),
 sc(13, 14, mode="split", type="price", url="챗GPT", label="월 구독료", img="logo/chatgpt.png", app="챗GPT Plus", was="29,000원", now="7,000원", sfx0="cash_chaching.wav"),
 sc(15, 16, mode="panel", type="clip", src="gm/p5k.mp4", url="gamsgo.com", label="클로드", icon="logo/claude.png", clipLen=4, hl=[[0.18, 0.05, 0.55, 0.62, 0.3]], sfx0="click_ui.wav"),
 sc(17, 18, mode="split", type="price", url="클로드", label="월 구독료", img="logo/claude.png", app="Claude Pro", was="29,000원", now="12,000원대", sfx0="cash_chaching.wav"),
 sc(19, 20, mode="split", type="logo1", url="제미나이 프로", label="NEW", img="logo/gemini.png", name="Gemini Pro", badge="새로 나옴", sfx0="sparkle.wav"),
 sc(21, 22, mode="split", type="price", url="제미나이 프로", label="월 구독료", img="logo/gemini.png", app="Gemini Pro", was="29,000원", now="11,000원대", sfx0="cash_chaching.wav"),
 sc(23, 23, mode="split", type="account", url="계정", label="본인 계정", sfx0="correct_ding.wav"),
 sc(25, 27, mode="panel", type="clip", src="gm/p6.mp4", url="gamsgo.com", label="실제 화면", clipLen=11.9, sfx0="swipe_card.wav"),
 sc(28, 29, mode="split", type="nox", url="결제 방법", label="필요 없음", items=["VPN", "해외카드"], sfx0="drop_switch.wav"),
 sc(30, 31, mode="panel", type="clip", src="gm/p7.mp4", url="gamsgo.com", label="원화 결제", clipLen=5.6, hl=[[0.55, 0.4, 0.43, 0.13, 0.55]], sfx0="click_ui.wav"),
 sc(32, 32, mode="panel", type="clip", src="gm/p7.mp4", url="gamsgo.com", label="프로모션 코드", clipLen=2.4, start=3.0, hl=[[0.06, 0.72, 0.58, 0.14, 0.05]], sfx0="click_ui.wav"),
 sc(34, 34, mode="split", type="comment", url="댓글", label="", keyword="겜스고", sfx0="pop_bubble.wav"),
 sc(35, 36, mode="split", type="dm", url="DM", label="자동 발송", items=["겜스고 사이트 링크", "추가 할인 코드"], sfx0="correct_notif.wav"),
]
CTA = {"from": ("s", 34), "at": ("s", 34), "keyword": "겜스고", "title": "", "items": []}  # GReel 은 장면으로 CTA 처리(빌드 호환용)
EARLY = []; SENT = []; SFX = []
NO_ZOOM = True
