import json

COMPANIES_PATH = "src/data/companies.json"
WAVE1_PATH = "scripts/scale_wave_1.json"
WAVE2_PATH = "scripts/scale_wave_2.json"

SCALES = ["중견기업", "중소기업", "스타트업·벤처"]

SCALE_SCHEMA = {
    "type": "object",
    "properties": {
        "records": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "id": {"type": "string"},
                    "employeeCount": {"type": "integer"},
                    "employeeYear": {"type": "string"},
                    "revenueKrw": {"type": "number"},
                    "revenueYear": {"type": "string"},
                    "companyScale": {"type": "string", "enum": SCALES},
                },
                "required": [
                    "id",
                    "employeeCount",
                    "employeeYear",
                    "revenueKrw",
                    "revenueYear",
                    "companyScale",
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
            "name": x["name"],
            "englishName": x["englishName"],
            "foundedYear": x.get("foundedYear"),
            "listingStatus": x["listingStatus"],
            "region": x["region"],
            "note": x.get("note", ""),
        }
        for x in items
    ]
    items_json = json.dumps(compact, ensure_ascii=False, indent=2)
    return f"""[규모·매출·직원수 배치 {batch_name}] 방산혁신기업 100 선정 기업 {len(items)}개사 조사

아래 기업 목록 각각에 대해 `search_web` 도구를 사용해 **최근 임직원 수**, **최근 연매출액**, **기업규모 구분**을 조사해 JSON으로 반환하세요.

대상 기업 목록:
{items_json}

필수 규칙 (추측·날조 절대 금지):
1. `id`: 대상 목록의 `id` 그대로 유지.
2. `employeeCount`: 최근 공개된 임직원 수(정수, 예: `145`, `32`). 국민연금 가입자 수, DART 사업보고서, 사람인/잡코리아/혁신의숲/더브이씨/언론 보도 기준. 확인 불가 시 `-1`.
3. `employeeYear`: 확인된 임직원 수의 기준 연도(예: `"2025"`, `"2024"`, `"2026"`). 미확인 시 `""`.
4. `revenueKrw`: 최근 공개된 연간 매출액(**억원 단위 숫자**, 예: 825억 원이면 `825`, 12억 4천만 원이면 `12.4`, 5억 원이면 `5`). DART, 사람인, 잡코리아, 나이스비즈인포, 혁신의숲, 언론 보도 기준. 확인 불가 시 `-1`.
5. `revenueYear`: 확인된 매출액의 회계연도(예: `"2025"`, `"2024"`). 미확인 시 `""`.
6. `companyScale`: 다음 3개 중 정확히 1개 선택:
   - `"중견기업"`: 공식 중견기업 지정·매출 1,000억 이상 중견 규모·또는 중견/대기업 그룹 계열 상장 중견사
   - `"중소기업"`: 업력이 오래되었거나 전통 제조·방산 중소기업(주로 2015년 이전 설립 또는 일반 중소기업)
   - `"스타트업·벤처"`: 딥테크 벤처·스타트업(VC 투자 중심 성장 기업 또는 최근 설립 기술 벤처)
7. 동명 기업 주의:
   - `c1-14` `(주)코모텍`: 정밀 서보모터 `KOMOTEK` (komotek.com).
   - `c3-04` `코모텍(주)`: 마이크로파·RF `COMOTECH` (comotech.com).

효율적으로 `search_web`을 병렬 호출하세요 (한 기업당 1회 검색으로 매출액·사원수·기업규모를 함께 조회, 필요 시 추가 검색).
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

phase("Wave 1: 1기~3기B 매출·직원수·기업규모 (53개사)")
res1 = await parallel(
    wave1,
    lambda nb: agent(
        build_prompt(nb[0], nb[1]),
        schema=SCALE_SCHEMA,
        role=f"Scale {nb[0]}",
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

phase("Wave 2: 3기C~5기B 매출·직원수·기업규모 (49개사)")
res2 = await parallel(
    wave2,
    lambda nb: agent(
        build_prompt(nb[0], nb[1]),
        schema=SCALE_SCHEMA,
        role=f"Scale {nb[0]}",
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
