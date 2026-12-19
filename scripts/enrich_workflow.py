import json
import os

SEED_PATH = "scripts/seed_102.json"
WAVE1_PATH = "scripts/raw_wave_1.json"
WAVE2_PATH = "scripts/raw_wave_2.json"

PRODUCT_CATEGORIES = [
    "위성·우주체계",
    "드론·무인기/안티드론",
    "지상·휴머노이드 로봇",
    "국방 AI·지휘통제(C4ISR)",
    "국방 반도체·RF/광소자",
    "레이더·전자전·센서",
    "항법·통신·데이터링크",
    "보안·신뢰성·시험평가",
    "핵심 소부장·구동/에너지",
]

DOMAINS = [
    "우주",
    "공중·드론",
    "지상·기동",
    "해양·수중",
    "전자전·사이버",
    "지휘통제·정보(ISR)",
    "군수·시험/인프라",
]

VALUE_CHAINS = [
    "완제품·체계",
    "핵심부품·소부장",
    "반도체·센서",
    "SW·AI 플랫폼",
    "시험·보안·인프라",
]

FIELDS = ["우주", "인공지능", "반도체", "로봇", "드론", "센서", "기타"]

LISTING = ["KOSPI", "KOSDAQ", "KONEX", "비상장"]

REGIONS = [
    "대전", "서울", "경기", "인천", "경남", "경북", "충북", "충남",
    "전북", "전남", "광주", "부산", "대구", "울산", "강원", "세종",
]

TAG_POOL = [
    "휴머노이드", "사족보행", "무인차량·UGV", "군집드론", "안티드론",
    "자율비행·주행", "유무인복합(MUM-T)", "초소형위성", "저궤도위성",
    "위성통신·안테나", "우주추진·발사체", "위성영상·GEOINT", "AI반도체·NPU",
    "GaN·전력반도체", "이미지·적외선센서", "광통신·레이저", "레이더·RF",
    "전자전·재밍", "LiDAR·광학", "음향·지뢰탐지", "항법·자이로",
    "전술통신·5G/FANET", "LLM·AI에이전트", "컴퓨터비전·AI감시",
    "합성데이터·M&S", "XR·디지털트윈", "암호·보안AI", "시험평가·인증",
    "고출력배터리", "정밀모터·구동기", "파워트레인·엔진", "첨단소재·복합재",
    "지휘통제·C4I", "수중·해양무인", "대전클러스터", "상장사",
]

COMPANY_SCHEMA = {
    "type": "object",
    "properties": {
        "companies": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "id": {"type": "string"},
                    "name": {"type": "string"},
                    "englishName": {"type": "string"},
                    "inferredField": {"type": "string", "enum": FIELDS},
                    "productCategory": {"type": "string", "enum": PRODUCT_CATEGORIES},
                    "domains": {
                        "type": "array",
                        "items": {"type": "string", "enum": DOMAINS},
                    },
                    "valueChain": {"type": "string", "enum": VALUE_CHAINS},
                    "listingStatus": {"type": "string", "enum": LISTING},
                    "stockCode": {"type": "string"},
                    "region": {"type": "string", "enum": REGIONS},
                    "cityDetail": {"type": "string"},
                    "summary": {"type": "string"},
                    "keyProducts": {
                        "type": "array",
                        "items": {"type": "string"},
                    },
                    "tags": {
                        "type": "array",
                        "items": {"type": "string"},
                    },
                    "website": {"type": "string"},
                    "articles": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "properties": {
                                "title": {"type": "string"},
                                "outlet": {"type": "string"},
                                "date": {"type": "string"},
                                "url": {"type": "string"},
                            },
                            "required": ["title", "outlet", "date", "url"],
                        },
                    },
                },
                "required": [
                    "id", "name", "englishName", "inferredField",
                    "productCategory", "domains", "valueChain",
                    "listingStatus", "stockCode", "region", "cityDetail",
                    "summary", "keyProducts", "tags", "website", "articles",
                ],
            },
        }
    },
    "required": ["companies"],
}


def build_prompt(batch_name, items):
    items_json = json.dumps(items, ensure_ascii=False, indent=2)
    return f"""[배치 {batch_name}] 방산혁신기업 100 선정 기업 {len(items)}개사 전수 리서치

아래 기업 목록 각각에 대해 `search_web` 도구를 사용해 정확히 조사하고 JSON으로 반환하세요.

대상 기업 목록:
{items_json}

필수 규칙 (매우 중요):
1. **URL 절대로 추측/기억 생성 금지**:
   - `website`와 `articles[].url`에는 반드시 `search_web` 도구가 반환한 `Sources:` 목록의 **실제 URL**(그라운딩 리다이렉트 `https://vertexaisearch.cloud.google.com/grounding-api-redirect/...` 포함)만 넣으세요!
   - `search_web` 결과에 공식 홈페이지 URL이 직접 나오지 않으면 빈 문자열 `""`로 두세요. 블로그/위키/뉴스/사람인/잡코리아 URL을 `website`에 넣지 마세요.
   - 각 기업당 **주요 기사 1~2건**(방산혁신기업 선정, 방산 기술/수주/성과/상장/계약 관련)을 반드시 `search_web`으로 찾아 실제 `Sources:`의 URL을 기입하세요. (2건 확보 권장, 최소 1건)
2. **동명 기업 주의**:
   - `c1-14` `(주)코모텍`(1기 드론): 정밀 서보모터·구동모터 전문 `KOMOTEK` (komotek.com). RF 기업과 혼동 금지!
   - `c3-04` `코모텍(주)`(3기 우주): 마이크로파·밀리미터파 RF/레이더 전문 `COMOTECH` (comotech.com). 모터 기업과 혼동 금지!
3. **필드 입력 규칙**:
   - `id`, `name`: 대상 목록의 값 그대로 유지.
   - `inferredField`: 1~4기는 `officialField`와 동일하게 기입. 5기(`officialField`가 `"미표기"`)는 `proposedTech`와 실제 사업을 바탕으로 `{', '.join(FIELDS)}` 중 가장 적합한 1개 선택.
   - `productCategory`: 다음 9개 중 정확히 1개 선택: {', '.join(PRODUCT_CATEGORIES)}
   - `domains`: 다음 중 1~3개 선택: {', '.join(DOMAINS)}
   - `valueChain`: 다음 중 정확히 1개 선택: {', '.join(VALUE_CHAINS)}
   - `listingStatus`: `KOSPI`, `KOSDAQ`, `KONEX`, `비상장` 중 택1 (2026년 12월 기준 최신 확인! 신규 상장 여부 꼭 확인).
   - `stockCode`: 상장사면 6자리 종목코드(예: `"361390"`), 비상장이면 `""`.
   - `region`: 본사 소재 광역지자체 (`{', '.join(REGIONS)}` 중 택1).
   - `cityDetail`: 시/군/구 단위(예: `"대전 유성구"`, `"경기 성남시"`).
   - `summary`: 한국어 1~2문장으로 핵심 방산 기술/사업 요약.
   - `keyProducts`: 핵심 방산/주력 제품·솔루션 2~4개 짧은 명사구.
   - `tags`: 다음 표준 태그 풀에서 우선 골라 3~6개 부여: {', '.join(TAG_POOL)}
     (상장사는 `상장사`, 대전 본사는 `대전클러스터` 포함)
4. 효율적으로 `search_web`을 병렬 호출하세요 (한 기업당 1~2회 검색: 공식 사이트/상장/지역 + 방산혁신기업 선정 기사).

반드시 모든 {len(items)}개 기업을 빠짐없이 `companies` 배열에 담아 `finish`로 반환하세요.
"""


def chunk(lst, sizes):
    out = []
    idx = 0
    for s in sizes:
        out.append(lst[idx:idx + s])
        idx += s
    assert idx == len(lst), f"Size mismatch: {idx} != {len(lst)}"
    return out


with open(SEED_PATH, "r", encoding="utf-8") as f:
    seed = json.load(f)

assert len(seed) == 102, f"Expected 102 companies, got {len(seed)}"

# Split into 11 batches: Wave 1 (6 batches = 53), Wave 2 (5 batches = 49)
batches = chunk(seed, [9, 9, 9, 8, 9, 9, 9, 11, 10, 10, 9])
names = [
    "1기A(c1-01~09)", "1기B(c1-10~18)",
    "2기A(c2-01~09)", "2기B(c2-10~17)",
    "3기A(c3-01~09)", "3기B(c3-10~18)",
    "3기C(c3-19~27)",
    "4기A(c4-01~11)", "4기B(c4-12~21)",
    "5기A(c5-01~10)", "5기B(c5-11~19)",
]

wave1 = list(zip(names[:6], batches[:6]))
wave2 = list(zip(names[6:], batches[6:]))

phase("Wave 1: 1기~3기B (6개 배치 병렬, 53개사)")
log(f"Starting Wave 1 with {sum(len(b) for _, b in wave1)} companies")
res1 = await parallel(
    wave1,
    lambda nb: agent(
        build_prompt(nb[0], nb[1]),
        schema=COMPANY_SCHEMA,
        role=f"Research {nb[0]}",
        type_name="research",
        model="flash",
    ),
)

wave1_companies = []
for (bname, bseed), r in zip(wave1, res1):
    got = r.get("companies", [])
    log(f"  {bname}: expected {len(bseed)}, got {len(got)}")
    wave1_companies.extend(got)

with open(WAVE1_PATH, "w", encoding="utf-8") as f:
    json.dump(wave1_companies, f, ensure_ascii=False, indent=2)
log(f"Saved {len(wave1_companies)} companies to {WAVE1_PATH}")

phase("Wave 2: 3기C~5기B (5개 배치 병렬, 49개사)")
log(f"Starting Wave 2 with {sum(len(b) for _, b in wave2)} companies")
res2 = await parallel(
    wave2,
    lambda nb: agent(
        build_prompt(nb[0], nb[1]),
        schema=COMPANY_SCHEMA,
        role=f"Research {nb[0]}",
        type_name="research",
        model="flash",
    ),
)

wave2_companies = []
for (bname, bseed), r in zip(wave2, res2):
    got = r.get("companies", [])
    log(f"  {bname}: expected {len(bseed)}, got {len(got)}")
    wave2_companies.extend(got)

with open(WAVE2_PATH, "w", encoding="utf-8") as f:
    json.dump(wave2_companies, f, ensure_ascii=False, indent=2)
log(f"Saved {len(wave2_companies)} companies to {WAVE2_PATH}")
print(f"DONE: wave1={len(wave1_companies)}, wave2={len(wave2_companies)}, total={len(wave1_companies)+len(wave2_companies)}")
