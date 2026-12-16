# 5편: 업리카 6개 채널 동시 업로드 (CTA 업리카) — [광고] 추천 수수료 표시 필수
SRC = "t3"; FACE_TOP = 330
AD = "광고 · 추천 링크(수수료) 포함"
KEEP = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 25, 26]
SUBS = [
 (0, "*인스타*, *스레드*, *유튜브*, *블로그*|아직도 *하나하나* 따로 올리시나요?"), (1, "마케터들의 *필수 도구*"), (2, "클로드코드한테 *이 말 한마디*면"), (3, "*6개 채널*에 올리는 방법|알려드릴게요"),
 (4, "첫 번째, *업리카*를|클로드코드에 *연결*합니다"), (5, "*주소 하나* 바로 붙여넣고"), (6, "*승인*만 해주면 연결이 끝이에요"),
 (7, "두 번째"), (8, "내 *SNS 채널*을 연결해줍니다"), (9, "*스레드*, *인스타*, *유튜브*"), (11, "*페이스북*, *텔레그램*,|*블로그*까지도 가능해요"),
 (12, "세 번째, *말로 시키면* 끝입니다"), (13, "이 글 *스레드*랑 *블로그*에 올려줘"), (14, "이 이미지"), (15, "*인스타*에 올려줘|이 영상 *유튜브*랑 *틱톡*,|*인스타*에 업로드해줘"),
 (16, "이렇게 *말만* 하면|각 채널 *규격에 맞게* 업로드돼요"), (17, "제가 *제일 좋았던* 건"), (18, "*네이버 블로그*까지 된다는 건데요"), (19, "아마 *블로그까지* 업로드되는 건|여기밖에 없을 거예요"),
 (25, "지금 *베타 버전*이라|추천인에 '*이슬*'을 넣으면|전부 *무료*로 사용하실 수 있습니다"),
 (26, "자세한 *연결 방법*이랑 *사용 방법*은|댓글에 '*업리카*' 남겨주시면|보내드릴게요"),
]
S = lambda i: ("s", i)
def sc(a, b, **k): return dict(**{"from": S(a), "to": S(b)}, **k)
SCENE_SFX = True
KW_STYLE = "rect_below"  # 2026-10-16: 키워드 스티커를 자막 아래·얇은 테두리·직사각형으로
BURST = [0, 4]  # 집중선
HOOK_KW = [(1, 1, "하나하나 따로?"), (2, 2, "필수 도구"), (3, 3, "말 한마디"), (4, 5, "6개 채널")]  # 머리 위 키워드 스티커
STICKERS = {"인스타": "logo/instagram.png", "스레드": "logo/threads.png", "쓰레드": "logo/threads.png", "유튜브": "logo/youtube.png", "블로그": "logo/naver.png", "페이스북": "logo/facebook.png", "텔레그램": "logo/telegram.png", "틱톡": "logo/tiktok.png"}
SCENES = [
 sc(6, 6, type="demo", demo="rec", src="e5/rec_home.mp4", url="uplika.com/ko", num="01 / 03", head="업리카", sfx0="pang.wav"),
 sc(7, 7, type="demo", demo="connect", left="logo/claude.png", right="logo/uplika.png", num="01 / 03", head="클로드코드에 연결", sfx0="riser_short.wav"),
 sc(8, 8, type="demo", demo="term", num="01 / 03", head="주소 붙여넣기", lines=[{"t": "cmd", "s": "업리카 연결해줘 (주소 붙여넣기)"}, {"t": "ask", "s": "브라우저에서 승인해주세요", "at": 26}], sfx0="typing_keyboard.wav"),
 sc(9, 9, type="demo", demo="approve", app="Uplika", img="logo/uplika.png", num="01 / 03", head="승인만 하면 끝", sfx0="click_ui.wav"),
 sc(10, 11, type="demo", demo="rec", src="e5/rec_grid.mp4", url="uplika.com/ko/onboarding", w=760, num="02 / 03", head="SNS 채널 연결", sfx0="pang.wav"),
 sc(12, 12, type="demo", demo="rec", src="e5/rec_list.mp4", url="uplika.com/ko/connections", w=400, num="02 / 03", head="채널 고르기", sfx0="click_ui.wav"),
 sc(13, 14, type="demo", demo="logorow", num="02 / 03", head="여기까지 가능", imgs=[["logo/facebook.png", "페이스북"], ["logo/telegram.png", "텔레그램"], ["logo/naver.png", "블로그"]], sfx0="pop_soap.wav"),
 sc(15, 15, type="word", num="03 / 03", text="말로 시키면 끝", hl="끝", sfx0="sparkle.wav"),
 sc(16, 16, type="demo", demo="term", num="03 / 03", head="글 올리기", lines=[{"t": "cmd", "s": "이 글 스레드랑 블로그에 올려줘"}, {"t": "ok", "s": "스레드 · 블로그 업로드", "at": 34}], sfx0="typing_keyboard.wav"),
 sc(17, 18, type="demo", demo="term", num="03 / 03", head="이미지 올리기", lines=[{"t": "cmd", "s": "이 이미지 인스타에 올려줘"}, {"t": "ok", "s": "인스타 업로드", "at": 30}], sfx0="click_ui.wav"),
 sc(19, 20, type="demo", demo="multi", num="03 / 03", head="영상은 한 번에", sfx0="riser_short.wav"),
 sc(21, 22, type="demo", demo="formats", head="채널마다 규격 맞춤", sfx0="swipe_card.wav"),
 sc(23, 23, type="word", text="최애 기능", hl="최애", sfx0="sparkle.wav"),
 sc(24, 24, type="demo", demo="logo", img="logo/naver.png", name="네이버 블로그", sub="까지 업로드", sfx0="pang.wav"),
 sc(25, 26, type="word", text="블로그까지 OK", hl="OK", small="제가 써본 도구 중에선 처음", sfx0="dingring.wav"),
 sc(27, 27, type="word", text="BETA", hl="BETA", small="지금은 베타", sfx0="drop_switch.wav"),
 sc(28, 28, type="demo", demo="signup", head="추천인 이슬", sfx0="typing_keyboard.wav"),
 sc(29, 29, type="word", text="베타 기간 무료", hl="무료", sfx0="cash_chaching.wav"),
]
CTA = {"from": ("s", 30), "at": ("s", 31), "keyword": "업리카", "title": "댓글 '업리카' → 정리본 DM", "items": [["업리카 연결 방법", "주소 붙여넣고 승인까지"], ["채널별 사용법", "말 한마디 예시 모음"], ["추천 링크", "uplika.com/ko?ref=leeseul"]]}
EARLY = [1, 2, 3]; SENT = [1, 2, 4, 7, 12, 16, 17, 25, 26]; SFX = []
