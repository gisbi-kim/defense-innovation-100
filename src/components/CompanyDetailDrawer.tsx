import { useEffect, useMemo } from 'react';
import {
  AlertCircle,
  BadgeCheck,
  Building2,
  Calendar,
  ExternalLink,
  Globe,
  Layers,
  MapPin,
  Newspaper,
  Tag,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import type { Company } from '../types/company';
import { FIELD_COLORS, LISTING_STYLES } from '../data/programMeta';

interface CompanyDetailDrawerProps {
  company: Company | null;
  allCompanies: Company[];
  onClose: () => void;
  onSelectCompany: (company: Company) => void;
  onClickTag: (tag: string) => void;
}

function getHostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function CompanyDetailDrawer({
  company,
  allCompanies,
  onClose,
  onSelectCompany,
  onClickTag,
}: CompanyDetailDrawerProps) {
  useEffect(() => {
    if (!company) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [company, onClose]);

  const related = useMemo(() => {
    if (!company) return [];
    const myTags = new Set(company.tags);
    const myDomains = new Set(company.domains);
    return allCompanies
      .filter((c) => c.id !== company.id)
      .map((c) => {
        let score = 0;
        if (c.productCategory === company.productCategory) score += 3;
        if (c.inferredField === company.inferredField) score += 1.5;
        for (const t of c.tags) {
          if (myTags.has(t) && t !== '상장사' && t !== '대전클러스터') score += 2;
        }
        for (const d of c.domains) {
          if (myDomains.has(d)) score += 0.8;
        }
        return { company: c, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((x) => x.company);
  }, [company, allCompanies]);

  if (!company) return null;

  const fc = FIELD_COLORS[company.inferredField] ?? FIELD_COLORS['기타'];
  const listingStyle = LISTING_STYLES[company.listingStatus] ?? LISTING_STYLES['비상장'];
  const isClosed = company.operatingStatus === '폐업';
  const isAcquired = company.operatingStatus === '피인수/자회사';
  const companyAge = company.foundedYear ? 2026 - company.foundedYear : null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={`${company.name} 상세 정보`}
      onClick={onClose}
    >
      <div
        className="animate-slide-in-right flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50 px-6 py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-navy-900 px-2 py-0.5 text-[11px] font-bold text-white">
                제{company.cohort}기 ({company.year})
              </span>
              <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${fc.bg} ${fc.text} ${fc.border}`}>
                {company.officialField === '미표기'
                  ? `추정: ${company.inferredField}`
                  : company.officialField}
              </span>
              <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${listingStyle}`}>
                {company.listingStatus}
                {company.stockCode ? ` · ${company.stockCode}` : ''}
              </span>
              <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                {company.companyScale}
              </span>
              {isClosed && (
                <span className="rounded-md border border-rose-300 bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-800">
                  폐업 확인
                </span>
              )}
              {isAcquired && (
                <span className="rounded-md border border-amber-300 bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                  피인수·자회사
                </span>
              )}
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              {company.name}
            </h2>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
              {company.englishName && <span>{company.englishName}</span>}
              {company.foundedYear && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                  <Calendar className="h-3 w-3" />
                  설립 {company.foundedYear}년
                  {companyAge !== null && companyAge >= 0 ? ` (${companyAge}년차)` : ''}
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Disambiguation / operating status note */}
          {(company.note || company.operatingNote) && (
            <div
              className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-5 ${
                isClosed
                  ? 'border-rose-200 bg-rose-50 text-rose-900'
                  : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              <AlertCircle
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  isClosed ? 'text-rose-700' : 'text-amber-700'
                }`}
              />
              <div className="space-y-1">
                {company.operatingNote && <div><strong>영업상태 비고:</strong> {company.operatingNote}</div>}
                {company.note && <div>{company.note}</div>}
              </div>
            </div>
          )}

          {company.officialField === '미표기' && (
            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3 text-xs leading-5 text-sky-900">
              제5기 공고문(제2026-124호)에는 공식 ‘분야’ 열이 표기되지 않았습니다. 위 분야(
              <strong>{company.inferredField}</strong>)는 공식 제안기술과 실제 사업을 바탕으로 분류한 값입니다.
            </div>
          )}

          {/* Outlinks bar */}
          <div className="flex flex-wrap gap-2.5">
            {company.website ? (
              <a
                href={company.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-navy-800"
              >
                <Globe className="h-4 w-4 text-sky-300" />
                <span>공식 웹사이트 ({getHostname(company.website)})</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-80" />
              </a>
            ) : (
              <span
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium ${
                  isClosed
                    ? 'border-rose-200 bg-rose-50 text-rose-700'
                    : 'border-slate-200 bg-slate-50 text-slate-400'
                }`}
              >
                {isClosed ? '폐업으로 공식 웹사이트 미운영' : '공식 웹사이트 미확인'}
              </span>
            )}
          </div>

          {/* Scale & Performance strip */}
          <section className="grid grid-cols-3 gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-center">
            <div>
              <div className="text-[10px] font-semibold text-slate-500">기업규모</div>
              <div className="mt-1 text-sm font-extrabold text-slate-900">
                {company.companyScale}
              </div>
            </div>
            <div className="border-x border-slate-200/80 px-2">
              <div className="text-[10px] font-semibold text-slate-500">
                최근 연매출{company.revenueYear ? ` (${company.revenueYear})` : ''}
              </div>
              <div className="mt-1 text-sm font-extrabold text-navy-900 tabular-nums">
                {company.revenueKrw !== null ? `${company.revenueKrw.toLocaleString()}억 원` : '비공개'}
              </div>
            </div>
            <div>
              <div className="inline-flex items-center justify-center gap-1 text-[10px] font-semibold text-slate-500">
                <Users className="h-3 w-3" />
                임직원 수{company.employeeYear ? ` (${company.employeeYear})` : ''}
              </div>
              <div className="mt-1 text-sm font-extrabold text-slate-900 tabular-nums">
                {company.employeeCount !== null ? `${company.employeeCount.toLocaleString()}명` : '미확인'}
              </div>
            </div>
          </section>

          {/* Dual card: Company Funding/Valuation vs Defense Innovation 100 Grant */}
          <section className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
                  <TrendingUp className="h-3.5 w-3.5 text-sky-600" />
                  전체 투자유치 · 기업가치
                </span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                  {company.latestRound}
                </span>
              </div>
              <div className="mt-2 text-base font-extrabold text-slate-900 tabular-nums">
                {company.totalFundingKrw !== null
                  ? `누적 약 ${company.totalFundingKrw.toLocaleString()}억 원`
                  : company.latestRound === '상장(IPO)'
                    ? `${company.listingStatus} 상장사`
                    : '비공개 / 자체자금'}
              </div>
              <div className="mt-1 text-xs leading-5 text-slate-600">{company.fundingSummary}</div>
              <div className="mt-2 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                <strong className="text-slate-700">기업가치/시총 참고:</strong>{' '}
                {company.valuationSummary}
              </div>
            </div>

            <div
              className={`rounded-xl border p-4 shadow-2xs ${
                company.projectGrantConfirmed
                  ? 'border-emerald-200 bg-emerald-50/50'
                  : 'border-slate-200 bg-slate-50/70'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600">
                  <BadgeCheck
                    className={`h-3.5 w-3.5 ${
                      company.projectGrantConfirmed ? 'text-emerald-600' : 'text-slate-400'
                    }`}
                  />
                  방산혁신 100 전용 과제 지원
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                    company.projectGrantConfirmed
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {company.projectGrantConfirmed ? '협약액 확인' : '개별액 비공개'}
                </span>
              </div>
              <div className="mt-2 text-base font-extrabold text-slate-900 tabular-nums">
                {company.projectGrantConfirmed && company.projectGrantAmountKrw !== null
                  ? `약 ${company.projectGrantAmountKrw.toLocaleString()}억 원`
                  : '최대 50억 원 한도'}
              </div>
              <div className="mt-1 text-xs leading-5 text-slate-600">
                {company.projectGrantSummary}
              </div>
              <div className="mt-2 border-t border-slate-200/70 pt-2 text-[10px] leading-4 text-slate-500">
                제도 기준: 최장 5년, 정부출연금 최대 50억 원(총사업비 75% 이내 + 민간 25% 이상).
              </div>
            </div>
          </section>

          {/* Core metadata grid */}
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
            <div>
              <div className="text-slate-500">제품군 분류</div>
              <div className="mt-1 font-bold text-slate-900">{company.productCategory}</div>
            </div>
            <div>
              <div className="text-slate-500">가치사슬 단계</div>
              <div className="mt-1 font-bold text-slate-900">{company.valueChain}</div>
            </div>
            <div>
              <div className="flex items-center gap-1 text-slate-500">
                <MapPin className="h-3 w-3" /> 본사 소재지
              </div>
              <div className="mt-1 font-bold text-slate-900">
                {company.cityDetail || company.region}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1 text-slate-500">
                <Layers className="h-3 w-3" /> 전장·운용 도메인
              </div>
              <div className="mt-1 font-bold text-slate-900">{company.domains.join(' · ')}</div>
            </div>
          </div>

          {/* Official proposed tech (cohorts 4-5) */}
          {company.proposedTech && (
            <section>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                공식 선정 제안기술 (방사청 공고 원문)
              </h3>
              <div className="mt-2 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 text-sm font-medium leading-6 text-indigo-950">
                {company.proposedTech}
              </div>
            </section>
          )}

          {/* Summary */}
          <section>
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Building2 className="h-3.5 w-3.5" /> 사업 및 방산 기술 요약
            </h3>
            <p className="mt-2 text-sm leading-7 text-slate-700">
              {company.summary || '등록된 요약 정보가 없습니다.'}
            </p>
          </section>

          {/* Key products */}
          {company.keyProducts.length > 0 && (
            <section>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                핵심 제품 · 솔루션
              </h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {company.keyProducts.map((p) => (
                  <span
                    key={p}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Multi-tags */}
          <section>
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Tag className="h-3.5 w-3.5" /> 멀티 태그 (클릭 시 해당 태그 필터 적용)
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {company.tags.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    onClickTag(t);
                    onClose();
                  }}
                  className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-navy-900 hover:bg-navy-900 hover:text-white cursor-pointer"
                >
                  #{t}
                </button>
              ))}
            </div>
          </section>

          {/* Major articles */}
          <section>
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Newspaper className="h-3.5 w-3.5" /> 주요 기사 · 아웃링크 ({company.articles.length})
            </h3>
            {company.articles.length > 0 ? (
              <div className="mt-2 space-y-2.5">
                {company.articles.map((art) => (
                  <a
                    key={art.url}
                    href={art.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-3.5 transition hover:border-navy-800/40 hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold leading-snug text-slate-900 group-hover:text-navy-800">
                        {art.title}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">{art.outlet}</span>
                        {art.date && <span>· {art.date}</span>}
                        <span className="truncate text-slate-400">{getHostname(art.url)}</span>
                      </div>
                    </div>
                    <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 group-hover:text-navy-800" />
                  </a>
                ))}
              </div>
            ) : (
              <div className="mt-2 rounded-lg border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">
                확인된 주요 기사 링크가 없습니다.
              </div>
            )}
          </section>

          {/* Related companies */}
          {related.length > 0 && (
            <section className="border-t border-slate-200 pt-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                유사 기술·제품군 연관 기업
              </h3>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {related.map((rc) => (
                  <button
                    key={rc.id}
                    type="button"
                    onClick={() => onSelectCompany(rc)}
                    className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-left transition hover:border-navy-800/50 hover:bg-white cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">{rc.name}</span>
                      <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                        {rc.cohort}기
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-slate-500">
                      {rc.productCategory}
                      {rc.foundedYear ? ` · ${rc.foundedYear}년 설립` : ''}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
