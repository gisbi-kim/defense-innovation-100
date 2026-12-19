import json
import os
from collections import Counter

COMPANIES_PATH = "src/data/companies.json"
WAVE1_PATH = "scripts/scale_wave_1.json"
WAVE2_PATH = "scripts/scale_wave_2.json"
PATCH_PATH = "scripts/scale_patch.json"

ALLOWED_SCALES = {"중견기업", "중소기업", "스타트업·벤처"}


def main():
    with open(COMPANIES_PATH, "r", encoding="utf-8") as f:
        companies = json.load(f)

    scale_map = {}
    for p in (WAVE1_PATH, WAVE2_PATH, PATCH_PATH):
        if os.path.exists(p):
            with open(p, "r", encoding="utf-8") as f:
                arr = json.load(f)
            for item in arr:
                cid = item.get("id")
                if not cid:
                    continue
                if p == PATCH_PATH and cid in scale_map:
                    merged = dict(scale_map[cid])
                    for k, v in item.items():
                        if v not in (None, "", -1):
                            merged[k] = v
                    scale_map[cid] = merged
                else:
                    scale_map[cid] = item

    print(f"Loaded companies={len(companies)}, scale_records={len(scale_map)}")

    updated = []
    for c in companies:
        cid = c["id"]
        sc = scale_map.get(cid, {})

        emp = sc.get("employeeCount")
        if isinstance(emp, (int, float)) and 0 < int(emp) <= 50000:
            employee_count = int(emp)
        else:
            employee_count = None

        emp_year = (sc.get("employeeYear") or "").strip() if employee_count else ""

        rev = sc.get("revenueKrw")
        if isinstance(rev, (int, float)) and rev >= 0:
            revenue_krw = round(float(rev), 1)
            if revenue_krw.is_integer():
                revenue_krw = int(revenue_krw)
        else:
            revenue_krw = None

        rev_year = (sc.get("revenueYear") or "").strip() if revenue_krw is not None else ""

        scale = sc.get("companyScale", "중소기업")
        if scale not in ALLOWED_SCALES:
            scale = "중소기업"

        nc = dict(c)
        nc["employeeCount"] = employee_count
        nc["employeeYear"] = emp_year
        nc["revenueKrw"] = revenue_krw
        nc["revenueYear"] = rev_year
        nc["companyScale"] = scale
        updated.append(nc)

    with open(COMPANIES_PATH, "w", encoding="utf-8") as f:
        json.dump(updated, f, ensure_ascii=False, indent=2)

    print(f"Merged into {COMPANIES_PATH} ({len(updated)} companies)")
    print(f"  employeeCount OK: {sum(1 for x in updated if x['employeeCount'] is not None)}/{len(updated)}")
    print(f"  revenueKrw OK: {sum(1 for x in updated if x['revenueKrw'] is not None)}/{len(updated)}")
    print(f"  companyScale: {dict(Counter(x['companyScale'] for x in updated))}")

    top_rev = sorted([x for x in updated if x["revenueKrw"] is not None], key=lambda x: x["revenueKrw"], reverse=True)[:5]
    print("  Top 5 revenue:", [(x["name"], x["revenueKrw"], x["revenueYear"]) for x in top_rev])
    top_emp = sorted([x for x in updated if x["employeeCount"] is not None], key=lambda x: x["employeeCount"], reverse=True)[:5]
    print("  Top 5 employees:", [(x["name"], x["employeeCount"], x["employeeYear"]) for x in top_emp])


if __name__ == "__main__":
    main()
