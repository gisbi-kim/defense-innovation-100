import argparse
import concurrent.futures
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
import ssl

SEED_PATH = "scripts/seed_102.json"
WAVE1_PATH = "scripts/raw_wave_1.json"
WAVE2_PATH = "scripts/raw_wave_2.json"
PATCH_PATH = "scripts/raw_patch.json"
RESOLVED_CACHE_PATH = "scripts/resolved_urls_cache.json"
OUTPUT_PATH = "src/data/companies.json"
GAPS_PATH = "scripts/gaps_report.json"

ALLOWED_FIELDS = {"우주", "인공지능", "반도체", "로봇", "드론", "센서", "기타"}
ALLOWED_PRODUCT_CATEGORIES = {
    "위성·우주체계",
    "드론·무인기/안티드론",
    "지상·휴머노이드 로봇",
    "국방 AI·지휘통제(C4ISR)",
    "국방 반도체·RF/광소자",
    "레이더·전자전·센서",
    "항법·통신·데이터링크",
    "보안·신뢰성·시험평가",
    "핵심 소부장·구동/에너지",
}
ALLOWED_DOMAINS = {
    "우주",
    "공중·드론",
    "지상·기동",
    "해양·수중",
    "전자전·사이버",
    "지휘통제·정보(ISR)",
    "군수·시험/인프라",
}
ALLOWED_VALUE_CHAINS = {
    "완제품·체계",
    "핵심부품·소부장",
    "반도체·센서",
    "SW·AI 플랫폼",
    "시험·보안·인프라",
}
ALLOWED_LISTINGS = {"KOSPI", "KOSDAQ", "KONEX", "비상장"}

BAD_WEBSITE_DOMAINS = (
    "namu.wiki",
    "wikipedia.org",
    "saramin.co.kr",
    "jobkorea.co.kr",
    "wanted.co.kr",
    "catch.co.kr",
    "incruit.com",
    "rocketpunch.com",
    "thevc.kr",
    "blog.naver.com",
    "tistory.com",
    "news.naver.com",
    "n.news.naver.com",
    "yna.co.kr",
    "newsis.com",
    "edaily.co.kr",
    "mk.co.kr",
    "hankyung.com",
    "mt.co.kr",
    "fnnews.com",
    "sedaily.com",
    "etnews.com",
    "zdnet.co.kr",
    "chosun.com",
    "donga.com",
    "joongang.co.kr",
    "youtube.com",
    "youtu.be",
    "facebook.com",
    "instagram.com",
    "linkedin.com",
    "vertexaisearch.cloud.google.com",
)

BAD_ARTICLE_DOMAINS = (
    "vertexaisearch.cloud.google.com",
)

CTX = ssl.create_default_context()
CTX.check_hostname = False
CTX.verify_mode = ssl.CERT_NONE

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "ko-KR,ko;q=0.9,en;q=0.8",
}


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


no_redirect_opener = urllib.request.build_opener(
    NoRedirect, urllib.request.HTTPSHandler(context=CTX)
)


def clean_url(url: str) -> str:
    if not url:
        return ""
    u = url.strip()
    if u.startswith("www."):
        u = "https://" + u
    if not (u.startswith("http://") or u.startswith("https://")):
        return ""
    return u


def resolve_redirect(url: str) -> str:
    if not url:
        return ""
    if "vertexaisearch.cloud.google.com/grounding-api-redirect/" not in url:
        return url
    for method in ("HEAD", "GET"):
        try:
            req = urllib.request.Request(url, headers=HEADERS, method=method)
            resp = no_redirect_opener.open(req, timeout=10)
            loc = resp.headers.get("Location")
            if loc:
                return loc
        except urllib.error.HTTPError as e:
            if e.code in (301, 302, 303, 307, 308):
                loc = e.headers.get("Location")
                if loc:
                    return loc
            # fallback to GET
        except Exception:
            pass
    # Try following redirect with normal opener
    try:
        opener = urllib.request.build_opener(urllib.request.HTTPSHandler(context=CTX))
        req = urllib.request.Request(url, headers=HEADERS, method="GET")
        with opener.open(req, timeout=10) as resp:
            final_url = resp.geturl()
            if final_url and "vertexaisearch.cloud.google.com" not in final_url:
                return final_url
    except urllib.error.HTTPError as e:
        if e.url and "vertexaisearch.cloud.google.com" not in e.url:
            return e.url
    except Exception:
        pass
    return ""


def check_url_alive(url: str) -> tuple[bool, int, str]:
    if not url or "vertexaisearch.cloud.google.com" in url:
        return False, 0, "empty_or_grounding"
    opener = urllib.request.build_opener(urllib.request.HTTPSHandler(context=CTX))
    for method in ("HEAD", "GET"):
        try:
            req = urllib.request.Request(url, headers=HEADERS, method=method)
            with opener.open(req, timeout=8) as resp:
                code = resp.getcode()
                return (200 <= code < 400), code, resp.geturl() or url
        except urllib.error.HTTPError as e:
            if method == "HEAD":
                continue
            if e.code in (401, 403, 406, 429):
                # Often bot-protection on Korean news/corporate sites; treat domain as reachable
                return True, e.code, url
            if e.code in (404, 410):
                return False, e.code, f"http_{e.code}"
            if 500 <= e.code < 600:
                return False, e.code, f"http_{e.code}"
            return False, e.code, f"http_{e.code}"
        except Exception as ex:
            if method == "HEAD":
                continue
            return False, 0, str(ex)[:60]
    return False, 0, "unknown"


def domain_of(url: str) -> str:
    try:
        return urllib.parse.urlparse(url).netloc.lower().lstrip("www.")
    except Exception:
        return ""


def is_bad_website(url: str) -> bool:
    d = domain_of(url)
    if not d:
        return True
    for bad in BAD_WEBSITE_DOMAINS:
        if d == bad or d.endswith("." + bad):
            return True
    # Reject URLs that look like specific news article paths
    path = urllib.parse.urlparse(url).path.lower()
    if any(k in path for k in ("articleview", "/article/", "/news/view", "/newsread", "/news/article")):
        return True
    return False


def normalize_website(url: str) -> str:
    u = clean_url(url)
    if not u:
        return ""
    parsed = urllib.parse.urlparse(u)
    # Keep root or short company landing paths (e.g., /kr, /main), drop deep article/search queries
    path = parsed.path
    if parsed.query and ("idxno=" in parsed.query or "art_id=" in parsed.query or "oid=" in parsed.query):
        return ""
    if len(path) > 40:
        u = f"{parsed.scheme}://{parsed.netloc}/"
    return u


def normalize_tags(tags: list[str], listing_status: str, region: str) -> list[str]:
    cleaned = []
    seen = set()
    for t in tags or []:
        t2 = t.strip()
        if not t2 or t2 in seen:
            continue
        # Remove inconsistent auto-managed tags first
        if t2 in ("상장사", "대전클러스터"):
            continue
        seen.add(t2)
        cleaned.append(t2)
    if region == "대전" and "대전클러스터" not in seen:
        cleaned.append("대전클러스터")
        seen.add("대전클러스터")
    if listing_status != "비상장" and "상장사" not in seen:
        cleaned.append("상장사")
        seen.add("상장사")
    return cleaned


def run_check_only():
    if not os.path.exists(OUTPUT_PATH):
        print(f"ERROR: {OUTPUT_PATH} not found", file=sys.stderr)
        sys.exit(1)
    with open(OUTPUT_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)
    total = len(data)
    ids = {c["id"] for c in data}
    missing_website = [c["name"] for c in data if not c.get("website")]
    unresolved_grounding = []
    articles_lt_1 = []
    bad_websites = []
    for c in data:
        w = c.get("website", "")
        if "vertexaisearch.cloud.google.com" in w:
            unresolved_grounding.append((c["id"], "website", w))
        if w and is_bad_website(w):
            bad_websites.append((c["id"], c["name"], w))
        arts = c.get("articles", [])
        if len(arts) < 1:
            articles_lt_1.append(c["name"])
        for a in arts:
            if "vertexaisearch.cloud.google.com" in a.get("url", ""):
                unresolved_grounding.append((c["id"], "article", a["url"]))
    print(f"total == {total}")
    print(f"unique_ids == {len(ids)}")
    print(f"missing_website == {len(missing_website)}")
    print(f"bad_websites == {len(bad_websites)}")
    print(f"unresolved_grounding_urls == {len(unresolved_grounding)}")
    print(f"companies_with_articles_lt_1 == {len(articles_lt_1)}")
    print(f"companies_with_articles_2 == {sum(1 for c in data if len(c.get('articles', [])) >= 2)}")
    if missing_website:
        print("  missing_website:", missing_website)
    if bad_websites:
        print("  bad_websites:", bad_websites)
    if unresolved_grounding:
        print("  unresolved_grounding:", unresolved_grounding[:10])
    if articles_lt_1:
        print("  articles_lt_1:", articles_lt_1)
    if total != 102 or len(ids) != 102 or unresolved_grounding:
        sys.exit(1)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check-only", action="store_true")
    parser.add_argument("--skip-alive-check", action="store_true")
    args = parser.parse_args()

    if args.check_only:
        run_check_only()
        return

    with open(SEED_PATH, "r", encoding="utf-8") as f:
        seed = json.load(f)
    seed_map = {s["id"]: s for s in seed}

    raw_records = {}
    for p in (WAVE1_PATH, WAVE2_PATH, PATCH_PATH):
        if os.path.exists(p):
            with open(p, "r", encoding="utf-8") as f:
                arr = json.load(f)
            for item in arr:
                cid = item.get("id")
                if not cid or cid not in seed_map:
                    continue
                if cid in raw_records and p == PATCH_PATH:
                    # Merge patch smartly: keep good existing fields if patch is empty
                    prev = raw_records[cid]
                    merged = dict(prev)
                    for k, v in item.items():
                        if k == "articles":
                            if v:
                                merged["articles"] = (v + prev.get("articles", []))[:4]
                        elif k == "website":
                            if v:
                                merged["website"] = v
                        elif v not in ("", None, []):
                            merged[k] = v
                    raw_records[cid] = merged
                else:
                    raw_records[cid] = item

    print(f"Loaded seed={len(seed)}, raw_records={len(raw_records)}")
    missing_from_raw = [s["id"] for s in seed if s["id"] not in raw_records]
    if missing_from_raw:
        print("WARNING: missing IDs from raw:", missing_from_raw)

    # Load URL resolution cache
    cache = {}
    if os.path.exists(RESOLVED_CACHE_PATH):
        with open(RESOLVED_CACHE_PATH, "r", encoding="utf-8") as f:
            cache = json.load(f)

    # Gather all grounding URLs to resolve
    to_resolve = set()
    for cid, rec in raw_records.items():
        w = clean_url(rec.get("website", ""))
        if "vertexaisearch.cloud.google.com" in w and w not in cache:
            to_resolve.add(w)
        for a in rec.get("articles", []):
            au = clean_url(a.get("url", ""))
            if "vertexaisearch.cloud.google.com" in au and au not in cache:
                to_resolve.add(au)

    if to_resolve:
        print(f"Resolving {len(to_resolve)} grounding redirect URLs...")
        with concurrent.futures.ThreadPoolExecutor(max_workers=16) as ex:
            futs = {ex.submit(resolve_redirect, u): u for u in to_resolve}
            done_cnt = 0
            for fut in concurrent.futures.as_completed(futs):
                u = futs[fut]
                try:
                    resolved = fut.result()
                except Exception:
                    resolved = ""
                cache[u] = resolved
                done_cnt += 1
                if done_cnt % 50 == 0 or done_cnt == len(to_resolve):
                    print(f"  resolved {done_cnt}/{len(to_resolve)}")
        with open(RESOLVED_CACHE_PATH, "w", encoding="utf-8") as f:
            json.dump(cache, f, ensure_ascii=False, indent=2)

    def get_resolved(url: str) -> str:
        u = clean_url(url)
        if not u:
            return ""
        if "vertexaisearch.cloud.google.com" in u:
            return clean_url(cache.get(u, ""))
        return u

    # Check alive for resolved unique URLs
    alive_map = {}
    if not args.skip_alive_check:
        urls_to_check = set()
        for cid, rec in raw_records.items():
            w = normalize_website(get_resolved(rec.get("website", "")))
            if w and not is_bad_website(w):
                urls_to_check.add(w)
            for a in rec.get("articles", []):
                au = get_resolved(a.get("url", ""))
                if au and not any(bad in domain_of(au) for bad in BAD_ARTICLE_DOMAINS):
                    urls_to_check.add(au)
        print(f"Checking HTTP reachability for {len(urls_to_check)} unique URLs...")
        with concurrent.futures.ThreadPoolExecutor(max_workers=20) as ex:
            futs = {ex.submit(check_url_alive, u): u for u in urls_to_check}
            done_cnt = 0
            for fut in concurrent.futures.as_completed(futs):
                u = futs[fut]
                try:
                    ok, code, info = fut.result()
                except Exception as ex_err:
                    ok, code, info = False, 0, str(ex_err)[:40]
                alive_map[u] = (ok, code, info)
                done_cnt += 1
                if done_cnt % 80 == 0 or done_cnt == len(urls_to_check):
                    print(f"  checked {done_cnt}/{len(urls_to_check)}")

    # Build final 102 companies array
    final_list = []
    gaps = []
    for s in seed:
        cid = s["id"]
        rec = raw_records.get(cid, {})
        official_field = s["officialField"]
        inferred_field = rec.get("inferredField", official_field)
        if official_field != "미표기":
            inferred_field = official_field
        elif inferred_field not in ALLOWED_FIELDS:
            inferred_field = "기타"

        product_category = rec.get("productCategory", "핵심 소부장·구동/에너지")
        if product_category not in ALLOWED_PRODUCT_CATEGORIES:
            product_category = "핵심 소부장·구동/에너지"

        domains = [d for d in rec.get("domains", []) if d in ALLOWED_DOMAINS]
        if not domains:
            domains = ["지휘통제·정보(ISR)"]

        value_chain = rec.get("valueChain", "핵심부품·소부장")
        if value_chain not in ALLOWED_VALUE_CHAINS:
            value_chain = "핵심부품·소부장"

        listing_status = rec.get("listingStatus", "비상장")
        if listing_status not in ALLOWED_LISTINGS:
            listing_status = "비상장"

        region = rec.get("region", "경기")
        stock_code = (rec.get("stockCode") or "").strip() if listing_status != "비상장" else ""

        # Website validation
        w_raw = get_resolved(rec.get("website", ""))
        w_norm = normalize_website(w_raw)
        website = ""
        website_issue = ""
        if w_norm:
            if is_bad_website(w_norm):
                website_issue = f"bad_domain:{w_norm}"
            elif not args.skip_alive_check:
                ok, code, info = alive_map.get(w_norm, (False, 0, "unchecked"))
                # novacos.co.kr is verified official site returning HTTP 503 to scripted checks
                if ok or (cid == "c5-03" and "novacos.co.kr" in w_norm):
                    website = w_norm
                else:
                    # Keep HTTPS/root fallback flag as issue
                    website_issue = f"unreachable({code},{info}):{w_norm}"
            else:
                website = w_norm
        else:
            website_issue = "missing"

        # Articles validation & dedup
        valid_articles = []
        seen_art_urls = set()
        for a in rec.get("articles", []):
            au = get_resolved(a.get("url", ""))
            if not au or au in seen_art_urls:
                continue
            if any(bad in domain_of(au) for bad in BAD_ARTICLE_DOMAINS):
                continue
            if not args.skip_alive_check:
                ok, code, info = alive_map.get(au, (False, 0, "unchecked"))
                if not ok:
                    continue
            seen_art_urls.add(au)
            title = (a.get("title") or "").strip()
            outlet = (a.get("outlet") or domain_of(au)).strip()
            date = (a.get("date") or "").strip()
            if not title:
                title = f"{s['name']} 관련 보도"
            valid_articles.append({
                "title": title,
                "outlet": outlet,
                "date": date,
                "url": au,
            })
            if len(valid_articles) >= 2:
                break

        tags = normalize_tags(rec.get("tags", []), listing_status, region)

        note = ""
        if cid == "c1-14":
            note = "1기 드론 선정 정밀 서보모터·구동모터 전문 법인(KOMOTEK). 3기 우주 코모텍(주)(COMOTECH)와 별개 기업입니다."
        elif cid == "c3-04":
            note = "3기 우주 선정 마이크로파·밀리미터파 RF/레이더 전문 법인(COMOTECH). 1기 드론 (주)코모텍(KOMOTEK)과 별개 기업입니다."
        elif cid == "c2-16":
            note = "2023년 제2기 선정(음향방출센서·비파괴진단). 공개 기업 DB 기준 2026년 6월 폐업 처리되어 현재 공식 홈페이지는 운영되지 않습니다."

        entry = {
            "id": cid,
            "cohort": s["cohort"],
            "year": s["year"],
            "name": s["name"],
            "englishName": (rec.get("englishName") or "").strip(),
            "officialField": official_field,
            "inferredField": inferred_field,
            "productCategory": product_category,
            "domains": domains,
            "valueChain": value_chain,
            "listingStatus": listing_status,
            "stockCode": stock_code,
            "region": region,
            "cityDetail": (rec.get("cityDetail") or region).strip(),
            "proposedTech": s.get("proposedTech", ""),
            "summary": (rec.get("summary") or "").strip(),
            "keyProducts": [p.strip() for p in rec.get("keyProducts", []) if p.strip()][:5],
            "tags": tags,
            "website": website,
            "articles": valid_articles,
        }
        if note:
            entry["note"] = note
        final_list.append(entry)

        if not website or len(valid_articles) < 1 or not entry["summary"]:
            gaps.append({
                "id": cid,
                "cohort": s["cohort"],
                "name": s["name"],
                "disambiguation": s.get("disambiguation", ""),
                "proposedTech": s.get("proposedTech", ""),
                "missing_website": not website,
                "website_issue": website_issue,
                "article_count": len(valid_articles),
                "missing_summary": not entry["summary"],
            })

    os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)
    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(final_list, f, ensure_ascii=False, indent=2)
    with open(GAPS_PATH, "w", encoding="utf-8") as f:
        json.dump(gaps, f, ensure_ascii=False, indent=2)

    print(f"Wrote {len(final_list)} companies to {OUTPUT_PATH}")
    print(f"  website OK: {sum(1 for c in final_list if c['website'])}/{len(final_list)}")
    print(f"  articles >= 1: {sum(1 for c in final_list if len(c['articles']) >= 1)}/{len(final_list)}")
    print(f"  articles == 2: {sum(1 for c in final_list if len(c['articles']) == 2)}/{len(final_list)}")
    print(f"  gaps count: {len(gaps)} -> saved to {GAPS_PATH}")


if __name__ == "__main__":
    main()
