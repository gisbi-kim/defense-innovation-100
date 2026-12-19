import json

COMPANIES_PATH = "src/data/companies.json"
WAVE1_PATH = "scripts/finance_wave_1.json"
WAVE2_PATH = "scripts/finance_wave_2.json"

OPERATING_STATUSES = ["영업중", "폐업", "피인수/자회사"]
FUNDING_ROUNDS = [
    "Seed",
    "Pre-A",
    "Series A",
    "Series B",
    "Series C+",
    "Pre-IPO",
    "상장(IPO)",
    "비공개/자체자금",
]

FINANCE_SCHEMA = {
    "type": "object",
    "properties": {
        "records": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "id": {"type": "string"},
                    "foundedYear": {"type": "integer"},
                    "operatingStatus": {"type": "string", "enum": OPERATING_STATUSES},
                    "operatingNote": {"type": "string"},
                    "totalFundingKrw": {"type": "number"},
                    "latestRound": {"type": "string", "enum": FUNDING_ROUNDS},
                    "fundingSummary": {"type": "string"},
                    "valuationSummary": {"type": "string"},
                    "projectGrantAmountKrw": {"type": "number"},
                    "projectGrantSummary": {"type": "string"},
                    "projectGrantConfirmed": {"type": "boolean"},
                },
                "required": [
                    "id",
                    "foundedYear",
                    "operatingStatus",
                    "operatingNote",
                    "totalFundingKrw",
                    "latestRound",
                    "fundingSummary",
                    "valuationSummary",
                    "projectGrantAmountKrw",
                    "projectGrantSummary",
                    "projectGrantConfirmed",
                ],
            },
        }
    },
    "required": ["records"],
}


def build_prompt(batch_name, items):
    compact = [
        {
            "id": x["id"],
            "cohort": x["cohort"],
            "year": x["year"],
            "name": x["name"],
            "englishName": x["englishName"],
            "listingStatus": x["listingStatus"],
            "region": x["region"],
            "note": x.get("note", ""),
        }
        for x in items
    ]
    items_json = json.dumps(compact, ensure_ascii=False, indent=2)
    return f"""[재무·설립·과제 배치 {batch_name}] 방산혁신기업 100 선정 기업 {len(items)}개사 조사

아래 기업 목록 각각에 대해 `search_web` 도구를 사용해 정확히 조사하고 JSON으로 반환하세요.

대상 기업 목록:
{items_json}

필수 조사 항목 및 엄격한 규칙 (추측·날조 절대 금지):
1. `id`: 대상 목록의 `id`를 그대로 유지.
2. `foundedYear`: 공식 설립연도(정수, 예: `2016`). 검색으로 확실히 확인되지 않으면 `0`.
3. `operatingStatus`: `"영업중"` | `"폐업"` | `"피인수/자회사"` 중 택1.
   - 반드시 폐업, 회생, 파산, 대기업/상장사 피인수(예: 제노코 등) 여부를 검색으로 확인하세요!
   - `c2-16` 아이디케이는 2026년 6월 폐업 확인됨 → `"폐업"`.
4. `operatingNote`: 폐업 시점/사유, 피인수(인수사·연도), 사명 변경 등 확인된 특이사항 1줄 요약. 없으면 `""`.
5. `totalFundingKrw`: TheVC·혁신의숲·언론 보도로 확인된 **외부 누적 투자유치 금액(억원 단위 숫자)**, 예: 1700억이면 `1700`, 45.5억이면 `45.5`, 120억이면 `120`.
   - 외부 VC 누적 투자액이 확인되지 않거나 자체자금 운영 기업(또는 상장사로서 VC 누적 수치 미확인)이면 `-1`.
   - 상장사의 공모금액은 누적 VC 투자액과 혼동하지 말고, VC 누적액을 알 수 없을 때는 `-1`로 두고 `fundingSummary`에 공모/상장 정보를 기재하세요.
6. `latestRound`: `"Seed"` | `"Pre-A"` | `"Series A"` | `"Series B"` | `"Series C+"` | `"Pre-IPO"` | `"상장(IPO)"` | `"비공개/자체자금"` 중 택1.
   - 상장사(`KOSPI`/`KOSDAQ`/`KONEX`)는 특별한 사유가 없으면 `"상장(IPO)"`.
7. `fundingSummary`: 1줄 요약. 예:
   - 확인된 비상장 투자사: `"누적 약 1,700억 원 (Series C)"`
   - 상장사: `"KOSDAQ 상장 (2024, 공모 약 270억)"` 또는 누적 VC 투자 확인 시 `"KOSDAQ 상장 (VC 누적 약 350억)"`
   - 미확인/전통 중소기업: `"외부투자 비공개 / 자체자금"`
8. `valuationSummary`: 언론/VC/증권 DB에 공개된 최근 기업가치(밸류에이션) 또는 상장사 시총·상장 참고치. 예:
   - 비상장 공개 시: `"기업가치 약 1조 원대 (2025)"`, `"기업가치 약 1,500억 원 (2024)"`
   - 상장사: `"상장사(KOSDAQ, 시총/공모 기준 변동)"` 또는 최근 보도 시총이 있으면 `"시총 약 3,200억 원대 (보도 기준)"`
   - 확인 불가 시: `"비공개"`
9. **방산혁신기업 100 전용 R&D 과제 개별 협약 금액** (매우 중요 — 오탐 금지!):
   - 방위사업청·국기연은 제도상 "최대 5년간 50억 원 한도"를 안내하지만, 개별 기업의 실제 협약액은 일괄 공개하지 않습니다.
   - **실제 개별 협약/수주/선정 금액**(예: "전용 R&D 과제 42억 원 협약", "정부출연금 38억 원 확보", "총사업비 60억(국비 45억)")이 해당 기업 기사나 공시에서 **명시적으로 확인된 경우에만** `projectGrantConfirmed: true` 및 `projectGrantAmountKrw`에 국비/협약 억원 수치를 적으세요.
   - 단순히 "방산혁신기업 100 선정 시 최대 50억 원 지원"이라는 일반 제도 설명만 나오는 경우는 **절대 `50`을 적지 말고** 반드시 `projectGrantConfirmed: false`, `projectGrantAmountKrw: -1`, `projectGrantSummary: "최대 50억 한도 (개별액 비공개)"`로 적으세요!
10. **동명 기업 주의**:
   - `c1-14` `(주)코모텍`(1기 드론): 정밀 서보모터 `KOMOTEK` (komotek.com).
   - `c3-04` `코모텍(주)`(3기 우주): 마이크로파·RF `COMOTECH` (comotech.com).

효율적으로 `search_web`을 병렬 호출하세요 (한 기업당 1~2회 검색: 설립연도·폐업/인수·투자유치/기업가치 + 방산혁신기업 과제 협약액).
모든 {len(items)}개 기업을 빠짐없이 `records` 배열에 담아 `finish`로 반환하세요.
"""


def chunk(lst, sizes):
    out = []
    idx = 0
    for s in sizes:
        out.append(lst[idx:idx + s])
        idx += s
    assert idx == len(lst)
    return out


with open(COMPANIES_PATH, "r", encoding="utf-8") as f:
    companies = json.load(f)

assert len(companies) == 102

batches = chunk(companies, [9, 9, 9, 8, 9, 9, 9, 11, 10, 10, 9])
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

phase("Wave 1: 1기~3기B 설립연도·영업상태·투자·과제 (53개사)")
log(f"Starting Wave 1 with {sum(len(b) for _, b in wave1)} companies")
res1 = await parallel(
    wave1,
    lambda nb: agent(
        build_prompt(nb[0], nb[1]),
        schema=FINANCE_SCHEMA,
        role=f"Finance {nb[0]}",
        type_name="research",
        model="flash",
    ),
)

w1 = []
for (bname, bseed), r in zip(wave1, res1):
    got = r.get("records", [])
    log(f"  {bname}: expected {len(bseed)}, got {len(got)}")
    w1.extend(got)

with open(WAVE1_PATH, "w", encoding="utf-8") as f:
    json.dump(w1, f, ensure_ascii=False, indent=2)
log(f"Saved {len(w1)} records to {WAVE1_PATH}")

phase("Wave 2: 3기C~5기B 설립연도·영업상태·투자·과제 (49개사)")
log(f"Starting Wave 2 with {sum(len(b) for _, b in wave2)} companies")
res2 = await parallel(
    wave2,
    lambda nb: agent(
        build_prompt(nb[0], nb[1]),
        schema=FINANCE_SCHEMA,
        role=f"Finance {nb[0]}",
        type_name="research",
        model="flash",
    ),
)

w2 = []
for (bname, bseed), r in zip(wave2, res2):
    got = r.get("records", [])
    log(f"  {bname}: expected {len(bseed)}, got {len(got)}")
    w2.extend(got)

with open(WAVE2_PATH, "w", encoding="utf-8") as f:
    json.dump(w2, f, ensure_ascii=False, indent=2)
log(f"Saved {len(w2)} records to {WAVE2_PATH}")
print(f"DONE: wave1={len(w1)}, wave2={len(w2)}, total={len(w1)+len(w2)}")
