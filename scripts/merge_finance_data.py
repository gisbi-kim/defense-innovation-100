import json
import os
import re
from collections import Counter

COMPANIES_PATH = "src/data/companies.json"
WAVE1_PATH = "scripts/finance_wave_1.json"
WAVE2_PATH = "scripts/finance_wave_2.json"
PATCH_PATH = "scripts/finance_patch.json"
GAPS_PATH = "scripts/finance_gaps.json"

ALLOWED_STATUS = {"영업중", "폐업", "피인수/자회사"}
ALLOWED_ROUNDS = {
    "Seed",
    "Pre-A",
    "Series A",
    "Series B",
    "Series C+",
    "Pre-IPO",
    "상장(IPO)",
    "비공개/자체자금",
}


def is_false_positive_grant(summary: str, amt: float | None) -> bool:
    """Catch cases where an agent mistook generic '최대 50억' boilerplate for an actual grant."""
    if not summary:
        return True
    s = summary.strip()
    if "최대 50억" in s and "협약" not in s and "수주" not in s and "확보" not in s and "선정(" not in s:
        return True
    if "비공개" in s or "미확인" in s or "미공개" in s:
        return True
    if amt is None or amt <= 0 or amt > 120:
        return True
    return False


def main():
    with open(COMPANIES_PATH, "r", encoding="utf-8") as f:
        companies = json.load(f)

    fin_map = {}
    for p in (WAVE1_PATH, WAVE2_PATH, PATCH_PATH):
        if os.path.exists(p):
            with open(p, "r", encoding="utf-8") as f:
                arr = json.load(f)
            for item in arr:
                cid = item.get("id")
                if not cid:
                    continue
                if p == PATCH_PATH and cid in fin_map:
                    merged = dict(fin_map[cid])
                    for k, v in item.items():
                        if v not in (None, "", 0, -1):
                            merged[k] = v
                    fin_map[cid] = merged
                else:
                    fin_map[cid] = item

    print(f"Loaded companies={len(companies)}, finance_records={len(fin_map)}")

    missing_founded = []
    updated = []
    for c in companies:
        cid = c["id"]
        fin = fin_map.get(cid, {})

        # foundedYear
        fy = fin.get("foundedYear")
        if isinstance(fy, (int, float)) and 1950 <= int(fy) <= 2026:
            founded_year = int(fy)
        else:
            founded_year = None
            missing_founded.append({"id": cid, "cohort": c["cohort"], "name": c["name"], "englishName": c["englishName"]})

        # operatingStatus & operatingNote
        op_status = fin.get("operatingStatus", "영업중")
        if op_status not in ALLOWED_STATUS:
            op_status = "영업중"
        op_note = (fin.get("operatingNote") or "").strip()

        # Hard guarantee for c2-16 아이디케이
        if cid == "c2-16":
            op_status = "폐업"
            if not op_note:
                op_note = "공개 기업 DB 기준 2026년 6월 폐업 확인"

        # totalFundingKrw
        tf = fin.get("totalFundingKrw")
        if isinstance(tf, (int, float)) and tf > 0:
            total_funding = round(float(tf), 1)
            if total_funding.is_integer():
                total_funding = int(total_funding)
        else:
            total_funding = None

        # latestRound
        lr = fin.get("latestRound", "비공개/자체자금")
        if lr not in ALLOWED_ROUNDS:
            lr = "비공개/자체자금"
        if c.get("listingStatus") != "비상장" and lr == "비공개/자체자금":
            lr = "상장(IPO)"

        funding_summary = (fin.get("fundingSummary") or "").strip()
        if not funding_summary:
            if c.get("listingStatus") != "비상장":
                funding_summary = f"{c['listingStatus']} 상장"
            elif total_funding:
                funding_summary = f"누적 약 {total_funding:,}억 원 ({lr})"
            else:
                funding_summary = "외부투자 비공개 / 자체자금"

        valuation_summary = (fin.get("valuationSummary") or "").strip()
        if not valuation_summary:
            valuation_summary = f"상장사 ({c['listingStatus']})" if c.get("listingStatus") != "비상장" else "비공개"

        # projectGrant (strict anti-false-positive check)
        pg_conf = bool(fin.get("projectGrantConfirmed", False))
        pg_amt_raw = fin.get("projectGrantAmountKrw")
        pg_amt = None
        if isinstance(pg_amt_raw, (int, float)) and pg_amt_raw > 0:
            pg_amt = round(float(pg_amt_raw), 1)
            if pg_amt.is_integer():
                pg_amt = int(pg_amt)
        pg_sum = (fin.get("projectGrantSummary") or "").strip()

        if not pg_conf or is_false_positive_grant(pg_sum, pg_amt):
            pg_conf = False
            pg_amt = None
            pg_sum = "최대 50억 한도 (개별액 비공개)"

        nc = dict(c)
        nc["foundedYear"] = founded_year
        nc["operatingStatus"] = op_status
        nc["operatingNote"] = op_note
        nc["totalFundingKrw"] = total_funding
        nc["latestRound"] = lr
        nc["fundingSummary"] = funding_summary
        nc["valuationSummary"] = valuation_summary
        nc["projectGrantAmountKrw"] = pg_amt
        nc["projectGrantSummary"] = pg_sum
        nc["projectGrantConfirmed"] = pg_conf
        updated.append(nc)

    with open(COMPANIES_PATH, "w", encoding="utf-8") as f:
        json.dump(updated, f, ensure_ascii=False, indent=2)
    with open(GAPS_PATH, "w", encoding="utf-8") as f:
        json.dump(missing_founded, f, ensure_ascii=False, indent=2)

    print(f"Merged into {COMPANIES_PATH} ({len(updated)} companies)")
    print(f"  foundedYear OK: {sum(1 for x in updated if x['foundedYear'])}/{len(updated)}")
    print(f"  missing foundedYear: {len(missing_founded)} -> {GAPS_PATH}")
    print(f"  operatingStatus: {dict(Counter(x['operatingStatus'] for x in updated))}")
    print(f"  totalFundingKrw known: {sum(1 for x in updated if x['totalFundingKrw'] is not None)}/{len(updated)}")
    print(f"  latestRound: {dict(Counter(x['latestRound'] for x in updated))}")
    print(f"  projectGrantConfirmed: {sum(1 for x in updated if x['projectGrantConfirmed'])}/{len(updated)}")
    for x in updated:
        if x["projectGrantConfirmed"]:
            print(f"    GRANT CONFIRMED: {x['id']} {x['name']} -> {x['projectGrantAmountKrw']}억 | {x['projectGrantSummary']}")
    for x in updated:
        if x["operatingStatus"] != "영업중":
            print(f"    STATUS {x['operatingStatus']}: {x['id']} {x['name']} -> {x['operatingNote']}")


if __name__ == "__main__":
    main()
