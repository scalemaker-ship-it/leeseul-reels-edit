# 2편: 홈페이지 검색 노출 3단계 (CTA 홈페이지)
SRC = "t2"; FACE_TOP = 330
KEEP = [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 14, 15, 18, 19, 20, 21, 22, 23, 27, 28, 29, 31, 33, 35, 37, 38, 40, 41, 42, 47, 48]
SUBS = [
 (0, "홈페이지 만드는 건|클로드가 *10분*이면 해줍니다"), (1, "그런데 대부분 만들기만 하고|*못 찾는 사이트*가 돼요"),
 (2, "*네이버*랑 *구글*에|이 홈페이지 뜨게 하는 방법"), (3, "*3단계* 알려드릴게요"),
 (4, "홈페이지 만드는 건 *간단*합니다"), (5, "클로드에 *업종*이랑 *메뉴*"), (6, "*연락처*만 알려주고|만들어달라고 해보세요"),
 (8, "홈페이지가 완성되면|'*배포해줘*' 말 한마디만 하시면"), (9, "버셀에서 *인터넷 주소*가|바로 생깁니다"), (10, "*진짜*는 그다음이에요"),
 (14, "첫 번째는|*네이버 서치어드바이저*"), (15, "여기 등록 안 하면 네이버는|제 사이트가 *있는지도 몰라요*"),
 (18, "두 번째는 *구글 서치콘솔*에|등록하고 *사이트맵*까지"), (19, "제출하세요"),
 (20, "세 번째가 *가장 중요*한데"), (21, "내가 노출하고 싶은 *키워드*를"), (22, "제 웹사이트 *제목*과"), (23, "*설명*, 페이지마다|*따로따로* 다 넣어주세요"),
 (27, "이것도 클로드코드한테"), (28, "'사이트맵이랑 *메타태그* 넣어줘'|라고 *요청만* 하시면 됩니다"),
 (29, "*보너스*로 하나 더 알려드릴게요"), (31, "요즘은 *챗GPT*한테도 물어보고|가게 추천받고 병원 추천받잖아요"),
 (33, "자주 묻는 질문 *Q&A*를"), (35, "홈페이지에 써두면|AI가 *그대로 가져가서* 답변해줍니다"),
 (37, "이런 파일로"), (38, "AI한테 *사이트 요약본*도|남길 수 있어요"),
 (40, "저도 제 홈페이지랑 병원 홈페이지|이렇게 만들어서|다 *노출 성공*했습니다"), (41, "만드는 거에서 끝나지 말고|검색 결과에 *꼭 노출*시키세요"),
 (42, "홈페이지 만드는 *프롬프트*랑"), (47, "네이버랑 구글 *등록 순서*|정리한 가이드 댓글에"), (48, "'*홈페이지*' 남기면 보내드릴게요"),
]
S = lambda i: ("s", i)
def sc(a, b, **k): return dict(**{"from": S(a), "to": S(b)}, **k)
SCENE_SFX = True
STICKERS = {"네이버": "logo/naver.png", "구글": "logo/google.png", "피키": "logo/chatgpt.png"}
SCENES = [
 sc(7, 7, type="demo", demo="sitebuild", stage=0, num="준비", head="홈페이지 만들기"),
 sc(8, 8, type="demo", demo="sitebuild", stage=1, num="준비", head="업종 · 메뉴"),
 sc(9, 9, type="demo", demo="sitebuild", stage=2, num="준비", head="연락처"),
 sc(10, 10, type="demo", demo="sitebuild", stage=3, num="준비", head="완성", sfx0="dingring.wav"),
 sc(11, 11, type="demo", demo="deploy", stage=0, num="배포", head="완성된 홈페이지"),
 sc(12, 12, type="demo", demo="deploy", stage=1, num="배포", head="말 한마디", sfx0="typing_keyboard.wav"),
 sc(13, 13, type="demo", demo="deploy", stage=2, num="배포", head="버셀", sfx0="riser_short.wav"),
 sc(14, 14, type="demo", demo="deploy", stage=3, num="배포", head="주소 완성", sfx0="correct_ding.wav"),
 sc(15, 15, type="word", text="진짜는 지금부터", hl="지금부터", sfx0="sparkle.wav"),
 sc(16, 17, type="demo", demo="logo", img="logo/naver.png", name="서치어드바이저", sub="네이버", num="01 / 03", sfx0="pang.wav"),
 sc(18, 18, type="demo", demo="register", num="01 / 03", head="사이트 등록", brand="NAVER 서치어드바이저", color="#03c75a", url="searchadvisor.naver.com", field="사이트 등록", done="소유 확인 완료", sfx0="typing_keyboard.wav"),
 sc(19, 19, type="demo", demo="noresult", num="01 / 03", head="등록 안 하면", sfx0="drop_switch.wav"),
 sc(20, 20, type="demo", demo="logo", img="logo/google.png", name="서치콘솔", sub="구글", num="02 / 03", sfx0="pang.wav"),
 sc(21, 22, type="demo", demo="register", num="02 / 03", head="사이트맵 제출", brand="Google Search Console", color="#4285f4", url="search.google.com/search-console", field="URL 접두어", extra="sitemap.xml", done="사이트맵 제출 성공"),
 sc(23, 23, type="word", num="03 / 03", text="가장 중요", hl="중요", sfx0="drop_switch.wav"),
 sc(24, 24, type="demo", demo="serpstep", stage=0, num="03 / 03", head="키워드", sfx0="typing_keyboard.wav"),
 sc(25, 25, type="demo", demo="serpstep", stage=1, num="03 / 03", head="제목"),
 sc(26, 26, type="demo", demo="serpstep", stage=2, num="03 / 03", head="설명"),
 sc(27, 27, type="demo", demo="pagesmeta", num="03 / 03", head="페이지마다 따로", sfx0="swipe_card.wav"),
 sc(28, 28, type="demo", demo="logo", img="logo/claude.png", name="클로드코드", sfx0="pang.wav"),
 sc(29, 29, type="demo", demo="term", head="한마디 요청", lines=[{"t": "cmd", "s": "사이트맵이랑 메타태그 넣어줘"}], sfx0="typing_keyboard.wav"),
 sc(30, 30, type="demo", demo="term", head="자동으로 완료", lines=[{"t": "cmd", "s": "사이트맵이랑 메타태그 넣어줘", "at": -60}, {"t": "ok", "s": "sitemap.xml 생성", "at": 2}, {"t": "ok", "s": "12개 페이지 제목·설명 추가", "at": 10}], sfx0="correct_ding.wav"),
 sc(31, 31, type="word", text="보너스 팁", hl="보너스", sfx0="sparkle.wav"),
 sc(32, 32, type="demo", demo="bubbles", logo="logo/chatgpt.png", head="요즘은 AI에게", items=["강남 브런치 카페 추천해줘"], sfx0="notify_digital.wav"),
 sc(33, 33, type="demo", demo="bubbles", head="가게도 병원도", items=["주말 브런치 어디 가지?", "근처 치과 추천해줘"], sfx0="pop_soap.wav"),
 sc(34, 34, type="demo", demo="faq", head="자주 묻는 질문", sfx0="swipe_paper.wav"),
 sc(35, 35, type="demo", demo="faq", inSite=True, head="홈페이지에 써두면", sfx0="whoosh_short.wav"),
 sc(36, 36, type="demo", demo="aichat", head="AI가 가져가서 답변", question="강남 브런치 추천해줘", answer="'Sunny Brunch'는 지하 2시간 무료 주차가 돼요.", cite="my-brunch-cafe.com", sfx0="notify_hint.wav"),
 sc(37, 37, type="demo", demo="fileicon", name="llms.txt", head="이런 파일", sfx0="shutter_click.wav"),
 sc(38, 39, type="demo", demo="file", head="AI용 사이트 요약본", name="llms.txt", lines=["# Sunny Brunch", "> 강남역 5분 브런치 카페", "## 메뉴", "- 에그베네딕트, 팬케이크", "## 자주 묻는 질문", "- 주차: 지하 2시간 무료"]),
 sc(40, 40, type="demo", demo="twosites", stage=0, head="제가 만든 홈페이지", sfx0="swipe_card.wav"),
 sc(41, 42, type="demo", demo="twosites", stage=1, head="검색 노출", sfx0="dingring.wav"),
 sc(43, 43, type="compare", head="오늘부터는", left={"k": "대부분", "t": "만들기만"}, right={"k": "이제", "t": "검색 노출"}),
 sc(44, 44, type="word", text="꼭 노출까지", hl="노출", sfx0="sparkle.wav"),
]
CTA = {"from": 42, "at": 257.0, "keyword": "홈페이지", "title": "댓글 '홈페이지' → 정리본 DM", "items": [["홈페이지 만드는 프롬프트", "업종·메뉴·연락처만 바꿔 쓰기"], ["네이버·구글 등록 순서", "서치어드바이저 · 서치콘솔 · 사이트맵"]]}
EARLY = [1, 2, 3]; SENT = [1, 2, 4, 8, 10, 14, 18, 20, 27, 29, 31, 40, 42]; SFX = []
