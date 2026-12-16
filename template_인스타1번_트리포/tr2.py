# Tripo AI 재촬영본(크리스마스 딜, 할인 코드 포함 광고, 2026-12-11). 원본 = Downloads/v14044g50000dcdt3qfog65jjk7mfdi0.MP4
# 기존 tr.py(11-28, 12-06 수정) 규격 그대로 + 새 화면 촬영본(크리스마스 트리 회전, 디테일, 익스포트)
import sys; sys.path.insert(0, "eps"); from _h import mk
SRC = "tr2"; FACE_TOP = 640
KEEP = [0, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16]  # 1 = 첫 문장 더듬은 테이크, 3 = 잡음, 15 = "크리포" 말실수 테이크
SUBS = [
 (0, "AI가 *3D 업계*를 끝냈습니다|이제 *사진 한 장*이면|*30초* 안에 *3D 모델링*이 끝납니다"),
 (2, "제품 *3D 이미지*나|*숏폼 소스* 하나 만들려고|*외주* 맡기면|*비용*도 *시간*도 부담되잖아요|이제 *이 사이트 하나*면 됩니다"),
 (4, "여기 *트리포 AI* 들어가서|*사진 한 장*만 올려보세요|*생성* 누르고 *30초*만 기다리면|*앞면*, *뒷면*, *옆면*까지|살아있는 *3D 모델링*이|바로 나옵니다"),
 (5, "이렇게 *트리* 올리고"),
 (6, "*생성*하면"),
 (7, "와 이런 *솔잎*이나 *리본*처럼|질감이 *복잡한 소품*도|*디테일* 하나도 안 뭉치고|그대로 뽑혀요"),
 (8, "심지어 *여기서 끝이 아니라*|*익스포트* 누르면"),
 (9, "*영상 편집*이나|웹 *상세페이지*에서|바로 쓸 수 있는 *파일*로|*다운로드*도 가능합니다"),
 (10, "마침 *크리스마스 딜* 중이라서"),
 (11, "*연간 플랜* 최대 *60% 할인*에"),
 (12, "*보너스 크레딧*까지 주고요"),
 (13, "전달드리는 *코드* 입력해주시면"),
 (14, "할인에 *500 크레딧*도|*공짜*로 받으실 수 있어요"),
 (16, "궁금하신 분들은|댓글에 '*트리포*' 남겨주시면|보내드릴게요"),
]
# 자막 번호: 0~2 훅 / 3~7 외주 / 8~13 사용법 / 14~15 트리 / 16~19 디테일 / 20~21 익스포트 / 22~25 파일 / 26~31 혜택 / 32~34 CTA
TAIL_PAD = 0.1; END_PAD = 0.9
AD = "유료광고 포함"
S = lambda i: ("s", i)
def sc(a, b, **k): return dict(**{"from": S(a), "to": S(b)}, **k)
SCENE_SFX = True
KW_STYLE = "rect_below"
BURST = [0]
HOOK_KW = [(0, 0, "3D 업계 끝"), (1, 1, "사진 1장"), (2, 2, "30초 컷")]
STICKERS = {"트리포": "logo/tripo_full.png"}  # 2026-12-12 사용자: 트리포 말할 때 앱 아이콘 스티커
SCENES = [
 sc(3, 3, type="pic", img="tr2/pic_product.png", head="제품 3D 이미지", sfx0="pop_bubble.wav"),
 sc(4, 4, type="pic", img="tr2/pic_shortform.png", head="숏폼 소스", sfx0="swipe_paper.wav"),
 sc(5, 5, type="pic", img="tr2/pic_outsource.png", head="외주 맡기면?", sfx0="drop_switch.wav"),
 sc(6, 6, type="pic", img="tr2/pic_costtime.png", head="비용 + 시간 부담", sfx0="swipe_card.wav"),
 sc(7, 7, type="demo", demo="rec", full=True, src="tr2/rec_search.mp4", url="google.com", head="이 사이트 하나", sfx0=""),  # 12-12 사용자: 10초 쿵 소리 제외
 sc(8, 8, type="demo", demo="logo", img="logo/tripo_full.png", name="Tripo AI", sub="tripo3d.ai", head="접속", sfx0="pang.wav"),
 sc(20, 20, type="pic", img="tr2/pic_notend.png", head="끝이 아니라", sfx0="sparkle.wav"),
 sc(23, 23, type="pic", img="tr2/pic_detailpage.png", head="영상, 상세페이지", sfx0="swipe_paper.wav"),
 sc(24, 25, type="demo", demo="fileicon", name="tree.glb", head="파일 다운로드", sfx0="dingring.wav"),
 sc(26, 26, type="shot", img="tr2/xmas_banner.png", url="tripo3d.ai", fit=True, head="크리스마스 세일", sfx0="sparkle.wav"),
 sc(27, 27, type="shot", img="tr2/xmas_banner.png", url="tripo3d.ai", fit=True, still=True, zoom=[2.0, 6, 56, 1], head="최대 60% 할인", sfx0="correct_ding.wav"),
 sc(28, 28, type="shot", img="tr2/xmas_banner.png", url="tripo3d.ai", fit=True, still=True, zoom=[2.4, 6, 64, 2.0], head="보너스 크레딧", sfx0="pop_bubble.wav"),
 sc(29, 29, type="pic", img="tr2/pic_coupon.png", head="할인 코드 입력", sfx0="click_ui.wav"),
 sc(30, 31, type="pic", img="tr2/pic_credits.png", head="500 크레딧 무료", sfx0="dingring.wav"),
]
FULLS = [  # 화면 부분은 얼굴 빼고 전체화면(11-28 사용자 지시 유지)
 dict(**{"from": S(9), "to": S(9)}, src="tr2/full_upload.mp4", clipLen=2.6, head="사진 1장 업로드", sfx0="click_ui.wav"),
 dict(**{"from": S(10), "to": S(10)}, src="tr2/full_gen.mp4", clipLen=4.2, head="생성 30초", sfx0="riser_short.wav"),
 dict(**{"from": S(11), "to": S(13)}, src="tr2/full_rotate_old.mp4", clipLen=8, head="앞, 뒤, 옆면까지", sfx0="swipe_card.wav"),
 dict(**{"from": S(14), "to": S(15)}, src="tr2/full_rotate.mp4", clipLen=6, head="트리 3D 생성", sfx0="correct_ding.wav"),
 dict(**{"from": S(16), "to": S(19)}, src="tr2/full_detail.mp4", clipLen=6, head="디테일까지", sfx0="sparkle.wav"),
 dict(**{"from": S(21), "to": S(22)}, src="tr2/full_export.mp4", clipLen=6, head="익스포트", sfx0="click_ui.wav"),
]
CTA = {"from": ("s", 32), "at": ("s", 33), "swap": ("s", 33), "swap_off": 0.8,  # 12-12: 리스트 약 1.6초 보여주고 댓글로(원래 0.67초만 뜨고 넘어감)
       "keyword": "트리포", "above": True,  # 2026-12-12 사용자: 댓글 창은 머리 위로
       "title": "댓글 '트리포' → 정리본 DM",
       "items": [["트리포 AI 사이트 링크", "tripo3d.ai 바로가기"], ["할인 코드", "500 크레딧 무료"], ["사진 → 3D 만드는 순서", "업로드, 생성, 익스포트"]]}
EARLY = [0]; SENT = [0, 2, 4, 7, 8, 9, 10, 13, 16]; SFX = []
NO_ZOOM = True
# 2026-12-12 사용자 추가 요청
STICKER_SKIP_LOGO_SCENE = True  # "트리포 AI 들어가서" 로고 카드 장면엔 앱아이콘 하나만
EXTRA_STICKERS = [(3, 0.0, "tr2/st_necklace.png", 0, "sfx/qping.wav", 885, 120), (3, 0.3, "tr2/st_keyring.png", 1, "sfx/pang.wav", 885, 330), (3, 0.6, "tr2/st_phonecase.png", 2, "sfx/boing.wav", 885, 540)]  # 이미지 오른쪽 세로  # "제품 3D 이미지" 예시 소품
PUNCH = [(0, "끝냈습니다", 0.9, 1.25)]  # "끝냈습니다!" 얼굴 확대
