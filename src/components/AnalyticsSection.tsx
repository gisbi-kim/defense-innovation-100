import { useMemo } from 'react';
import {
  BarChart3,
  Building2,
  Calendar,
  MapPin,
  MousePointerClick,
  Tag,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import type {
  CohortNumber,
  Company,
  CompanyScale,
  DefenseField,
  DomainType,
  FoundedEra,
  FundingRound,
  ListingStatus,
  ProductCategory,
  ValueChainType,
} from '../types/company';
import { FIELD_COLORS, PRODUCT_CATEGORY_ORDER } from '../data/programMeta';
import { getFoundedEra } from './CompanyExplorer';

interface AnalyticsSectionProps {
  companies: Company[];
  onApplyFilter: (patch: {
    cohort?: CohortNumber;
    field?: DefenseField;
    productCategory?: ProductCategory;
    domain?: DomainType;
    valueChain?: ValueChainType;
    listing?: ListingStatus;
    region?: string;
    foundedEra?: FoundedEra;
    fundingRound?: FundingRound;
    companyScale?: CompanyScale;
    tag?: string;
  }) => void;
  onSelectCompany: (company: Company) => void;
  onOpenMap: () => void;
}

function countBy<T extends string | number>(items: T[]): [T, number][] {
  const m = new Map<T, number>();
  for (const x of items) m.set(x, (m.get(x) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

const ERA_ORDER: FoundedEra[] = ['~2000', '2001~2010', '2011~2015', '2016~2020', '2021~'];
const ROUND_ORDER: FundingRound[] = [
  'Seed',
  'Pre-A',
  'Series A',
  'Series B',
  'Series C+',
  'Pre-IPO',
  '상장(IPO)',
  '비공개/자체자금',
];

export function AnalyticsSection({
  companies,
  onApplyFilter,
  onSelectCompany,
  onOpenMap,
}: AnalyticsSectionProps) {
  const cohortStats = useMemo(() => {
    const cohorts: CohortNumber[] = [1, 2, 3, 4, 5];
    const yearMap: Record<CohortNumber, number> = {
      1: 2022,
      2: 2023,
      3: 2024,
      4: 2025,
      5: 2026,
    };
    const rows = cohorts.map((c) => {
      const list = companies.filter((co) => co.cohort === c);
      return {
        cohort: c,
        year: yearMap[c],
        total: list.length,
        byField: countBy(list.map((co) => co.inferredField)),
      };
    });
    const max = Math.max(...rows.map((r) => r.total), 1);
    return { rows, max };
  }, [companies]);

  const fieldStats = useMemo(
    () => countBy(companies.map((c) => c.inferredField)),
    [companies]
  );

  const productStats = useMemo(() => {
    const m = new Map<ProductCategory, number>();
    for (const c of companies) m.set(c.productCategory, (m.get(c.productCategory) ?? 0) + 1);
    return PRODUCT_CATEGORY_ORDER.map((cat) => [cat, m.get(cat) ?? 0] as const).sort(
      (a, b) => b[1] - a[1]
    );
  }, [companies]);

  const eraStats = useMemo(() => {
    const m = new Map<FoundedEra, number>();
    for (const c of companies) {
      const e = getFoundedEra(c.foundedYear);
      if (e) m.set(e, (m.get(e) ?? 0) + 1);
    }
    return ERA_ORDER.map((e) => [e, m.get(e) ?? 0] as const);
  }, [companies]);

  const roundStats = useMemo(() => {
    const m = new Map<FundingRound, number>();
    for (const c of companies) m.set(c.latestRound, (m.get(c.latestRound) ?? 0) + 1);
    return ROUND_ORDER.map((r) => [r, m.get(r) ?? 0] as const).filter(([, n]) => n > 0);
  }, [companies]);

  const topFunded = useMemo(() => {
    return companies
      .filter((c) => c.totalFundingKrw !== null && c.totalFundingKrw > 0)
      .sort((a, b) => (b.totalFundingKrw ?? 0) - (a.totalFundingKrw ?? 0))
      .slice(0, 10);
  }, [companies]);

  const topRevenue = useMemo(() => {
    return companies
      .filter((c) => c.revenueKrw !== null && c.revenueKrw > 0)
      .sort((a, b) => (b.revenueKrw ?? 0) - (a.revenueKrw ?? 0))
      .slice(0, 10);
  }, [companies]);

  const topEmployees = useMemo(() => {
    return companies
      .filter((c) => c.employeeCount !== null && c.employeeCount > 0)
      .sort((a, b) => (b.employeeCount ?? 0) - (a.employeeCount ?? 0))
      .slice(0, 10);
  }, [companies]);

  const scaleStats = useMemo(
    () => countBy(companies.map((c) => c.companyScale)),
    [companies]
  );

  const domainStats = useMemo(
    () => countBy(companies.flatMap((c) => c.domains)),
    [companies]
  );

  const valueChainStats = useMemo(
    () => countBy(companies.map((c) => c.valueChain)),
    [companies]
  );

  const listingStats = useMemo(
    () => countBy(companies.map((c) => c.listingStatus)),
    [companies]
  );

  const regionStats = useMemo(
    () => countBy(companies.map((c) => c.region)),
    [companies]
  );

  const tagStats = useMemo(
    () => countBy(companies.flatMap((c) => c.tags)),
    [companies]
  );

  const maxField = Math.max(...fieldStats.map(([, n]) => n), 1);
  const maxProduct = Math.max(...productStats.map(([, n]) => n), 1);
  const maxRegion = Math.max(...regionStats.map(([, n]) => n), 1);
  const maxEra = Math.max(...eraStats.map(([, n]) => n), 1);
  const maxRound = Math.max(...roundStats.map(([, n]) => n), 1);
  const maxTag = Math.max(...tagStats.map(([, n]) => n), 1);
  const listedCount = companies.filter((c) => c.listingStatus !== '비상장').length;
  const daejeonCount = companies.filter((c) => c.region === '대전').length;
  const fundedKnownCount = companies.filter((c) => c.totalFundingKrw !== null).length;
  const confirmedGrantCount = companies.filter((c) => c.projectGrantConfirmed).length;

  return (
    <div className="space-y-6">
      {/* Banner tip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-xs">
        <div className="flex items-center gap-2">
          <MousePointerClick className="h-4 w-4 text-navy-800" />
          <span>
            모든 막대·칩·항목을 <strong>클릭</strong>하면 해당 조건이 적용된{' '}
            <strong>전수 조회</strong> 화면으로 바로 이동합니다.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-medium text-slate-700">
          <span>
            전체 <strong className="tabular-nums text-navy-900">{companies.length}</strong>개사
          </span>
          <span>
            상장사{' '}
            <strong className="tabular-nums text-emerald-700">
              {listedCount}개사 ({Math.round((listedCount / Math.max(companies.length, 1)) * 100)}%)
            </strong>
          </span>
          <span>
            누적투자 공개 <strong className="tabular-nums text-sky-700">{fundedKnownCount}개사</strong>
          </span>
          <span>
            과제협약 확인 <strong className="tabular-nums text-teal-700">{confirmedGrantCount}개사</strong>
          </span>
          <span>
            대전 본사{' '}
            <strong className="tabular-nums text-indigo-700">
              {daejeonCount}개사
            </strong>
          </span>
        </div>
      </div>

      {/* Row 1: Cohort stacked bar chart + Integrated Field chart */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4.5 w-4.5 text-navy-800" />
              <h3 className="text-base font-bold text-slate-900">기수별 선정 규모 추이</h3>
            </div>
            <span className="text-[11px] text-slate-400">5기는 기술 기반 추정 분야 포함</span>
          </div>

          <div className="space-y-3.5">
            {cohortStats.rows.map((r) => (
              <button
                key={r.cohort}
                type="button"
                onClick={() => onApplyFilter({ cohort: r.cohort })}
                className="group block w-full text-left cursor-pointer"
              >
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 group-hover:text-navy-800">
                    제{r.cohort}기 <span className="font-normal text-slate-400">({r.year})</span>
                  </span>
                  <span className="font-bold text-navy-900 tabular-nums">{r.total}개사</span>
                </div>
                <div className="flex h-7 w-full overflow-hidden rounded-lg bg-slate-100 ring-1 ring-inset ring-slate-200/70">
                  {r.byField.map(([field, cnt]) => {
                    const widthPct = (cnt / cohortStats.max) * 100;
                    const color = FIELD_COLORS[field]?.bar ?? '#64748B';
                    return (
                      <div
                        key={field}
                        title={`${field}: ${cnt}개사`}
                        style={{ width: `${widthPct}%`, backgroundColor: color }}
                        className="flex h-full items-center justify-center text-[10px] font-bold text-white transition-opacity group-hover:opacity-90"
                      >
                        {cnt >= 3 ? cnt : ''}
                      </div>
                    );
                  })}
                </div>
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
            {Object.entries(FIELD_COLORS).map(([f, c]) => (
              <span key={f} className="inline-flex items-center gap-1.5 text-[11px] text-slate-600">
                <span className="h-2.5 w-2.5 rounded-xs" style={{ backgroundColor: c.bar }} />
                {f}
              </span>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900">통합 분야별 분포 (1~5기)</h3>
            <span className="text-[11px] text-slate-400">공식 분야 + 5기 추정 분야</span>
          </div>
          <div className="space-y-3">
            {fieldStats.map(([field, cnt]) => {
              const fc = FIELD_COLORS[field] ?? FIELD_COLORS['기타'];
              const pct = (cnt / maxField) * 100;
              return (
                <button
                  key={field}
                  type="button"
                  onClick={() => onApplyFilter({ field })}
                  className="group block w-full text-left cursor-pointer"
                >
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 group-hover:text-navy-800">
                      {field}
                    </span>
                    <span className="tabular-nums text-slate-600">
                      <strong className="font-bold text-slate-900">{cnt}</strong>개사 (
                      {Math.round((cnt / Math.max(companies.length, 1)) * 100)}%)
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-all group-hover:opacity-85"
                      style={{ width: `${pct}%`, backgroundColor: fc.bar }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* NEW Row: Founded Era + Funding Stage + Top 10 Funded */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Calendar className="h-4.5 w-4.5 text-navy-800" />
            <h3 className="text-base font-bold text-slate-900">설립연대별 분포</h3>
          </div>
          <div className="space-y-3">
            {eraStats.map(([era, cnt]) => (
              <button
                key={era}
                type="button"
                onClick={() => onApplyFilter({ foundedEra: era })}
                className="group block w-full text-left cursor-pointer"
              >
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 group-hover:text-navy-900">
                    {era}
                  </span>
                  <span className="font-bold text-slate-900 tabular-nums">{cnt}개사</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all group-hover:bg-indigo-500"
                    style={{ width: `${(cnt / maxEra) * 100}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-4.5 w-4.5 text-navy-800" />
            <h3 className="text-base font-bold text-slate-900">투자 단계별 분포</h3>
          </div>
          <div className="space-y-2.5">
            {roundStats.map(([round, cnt]) => (
              <button
                key={round}
                type="button"
                onClick={() => onApplyFilter({ fundingRound: round })}
                className="group block w-full text-left cursor-pointer"
              >
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 group-hover:text-navy-900">
                    {round}
                  </span>
                  <span className="font-bold text-slate-900 tabular-nums">{cnt}개사</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-sky-600 transition-all group-hover:bg-sky-500"
                    style={{ width: `${(cnt / maxRound) * 100}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Trophy className="h-4.5 w-4.5 text-amber-600" />
              <h3 className="text-base font-bold text-slate-900">누적 투자유치 상위 (공개 기준)</h3>
            </div>
            <span className="text-[10px] text-slate-400">단위: 억원</span>
          </div>
          {topFunded.length > 0 ? (
            <div className="space-y-1.5">
              {topFunded.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectCompany(c)}
                  className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-1.5 text-left text-xs transition hover:border-navy-800/40 hover:bg-white cursor-pointer"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="w-4 shrink-0 text-center font-bold text-slate-400 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="truncate font-bold text-slate-900">{c.name}</span>
                    <span className="shrink-0 text-[10px] text-slate-400">
                      {c.cohort}기 · {c.latestRound}
                    </span>
                  </div>
                  <span className="shrink-0 font-bold text-navy-900 tabular-nums">
                    {(c.totalFundingKrw ?? 0).toLocaleString()}억
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-slate-400">
              공개된 누적 투자유치 금액이 없습니다.
            </div>
          )}
        </section>
      </div>

      {/* NEW Row: Scale Breakdown + Top 10 Revenue + Top 10 Employees */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Building2 className="h-4.5 w-4.5 text-navy-800" />
            <h3 className="text-base font-bold text-slate-900">기업규모별 분포</h3>
          </div>
          <div className="space-y-3">
            {scaleStats.map(([sc, cnt]) => (
              <button
                key={sc}
                type="button"
                onClick={() => onApplyFilter({ companyScale: sc })}
                className="group block w-full text-left cursor-pointer"
              >
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 group-hover:text-navy-900">
                    {sc}
                  </span>
                  <span className="font-bold text-slate-900 tabular-nums">{cnt}개사</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-violet-600 transition-all group-hover:bg-violet-500"
                    style={{ width: `${(cnt / Math.max(companies.length, 1)) * 100}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4.5 w-4.5 text-emerald-600" />
              <h3 className="text-base font-bold text-slate-900">최근 연매출 상위 Top 10</h3>
            </div>
            <span className="text-[10px] text-slate-400">단위: 억원</span>
          </div>
          <div className="space-y-1.5">
            {topRevenue.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectCompany(c)}
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-1.5 text-left text-xs transition hover:border-navy-800/40 hover:bg-white cursor-pointer"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="w-4 shrink-0 text-center font-bold text-slate-400 tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="truncate font-bold text-slate-900">{c.name}</span>
                  <span className="shrink-0 text-[10px] text-slate-400">
                    {c.revenueYear || `${c.cohort}기`}
                  </span>
                </div>
                <span className="shrink-0 font-bold text-emerald-700 tabular-nums">
                  {(c.revenueKrw ?? 0).toLocaleString()}억
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="h-4.5 w-4.5 text-sky-600" />
              <h3 className="text-base font-bold text-slate-900">임직원 수 상위 Top 10</h3>
            </div>
            <span className="text-[10px] text-slate-400">단위: 명</span>
          </div>
          <div className="space-y-1.5">
            {topEmployees.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectCompany(c)}
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-1.5 text-left text-xs transition hover:border-navy-800/40 hover:bg-white cursor-pointer"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="w-4 shrink-0 text-center font-bold text-slate-400 tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="truncate font-bold text-slate-900">{c.name}</span>
                  <span className="shrink-0 text-[10px] text-slate-400">
                    {c.employeeYear || `${c.cohort}기`}
                  </span>
                </div>
                <span className="shrink-0 font-bold text-sky-800 tabular-nums">
                  {(c.employeeCount ?? 0).toLocaleString()}명
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Row: Product category + Region & Listing */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-base font-bold text-slate-900">9대 제품군별 분류 분포</h3>
          <div className="space-y-2.5">
            {productStats.map(([cat, cnt]) => {
              const pct = (cnt / maxProduct) * 100;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onApplyFilter({ productCategory: cat })}
                  className="group block w-full text-left cursor-pointer"
                >
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 group-hover:text-navy-900">
                      {cat}
                    </span>
                    <span className="font-bold text-slate-900 tabular-nums">{cnt}개사</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-navy-800 transition-all group-hover:bg-sky-600"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <div className="grid gap-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-4.5 w-4.5 text-navy-800" />
                <h3 className="text-base font-bold text-slate-900">본사 권역별 분포</h3>
              </div>
              <button
                type="button"
                onClick={onOpenMap}
                className="text-xs font-semibold text-navy-800 hover:underline cursor-pointer"
              >
                대한민국 지도로 보기 →
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {regionStats.map(([reg, cnt]) => (
                <button
                  key={reg}
                  type="button"
                  onClick={() => onApplyFilter({ region: reg })}
                  className="group flex items-center gap-2.5 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-left transition hover:border-navy-800/40 hover:bg-white cursor-pointer"
                >
                  <span className="w-10 shrink-0 text-xs font-bold text-slate-800">{reg}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className="h-full rounded-full bg-sky-600"
                      style={{ width: `${(cnt / maxRegion) * 100}%` }}
                    />
                  </div>
                  <span className="w-8 shrink-0 text-right text-xs font-bold text-slate-900 tabular-nums">
                    {cnt}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center gap-2">
                <Building2 className="h-4 w-4 text-navy-800" />
                <h3 className="text-sm font-bold text-slate-900">상장 여부 분포</h3>
              </div>
              <div className="space-y-2">
                {listingStats.map(([st, cnt]) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => onApplyFilter({ listing: st })}
                    className="flex w-full items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-white cursor-pointer"
                  >
                    <span>{st}</span>
                    <span className="tabular-nums text-navy-900">{cnt}개사</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-sm font-bold text-slate-900">가치사슬 단계 분포</h3>
              <div className="space-y-2">
                {valueChainStats.map(([vc, cnt]) => (
                  <button
                    key={vc}
                    type="button"
                    onClick={() => onApplyFilter({ valueChain: vc })}
                    className="flex w-full items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-white cursor-pointer"
                  >
                    <span>{vc}</span>
                    <span className="tabular-nums text-navy-900">{cnt}개사</span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Battlefield domain chips */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3.5 text-base font-bold text-slate-900">운용·전장 도메인 분포 (복수 선택 기준)</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {domainStats.map(([dom, cnt]) => (
            <button
              key={dom}
              type="button"
              onClick={() => onApplyFilter({ domain: dom })}
              className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-center transition hover:border-navy-800 hover:bg-navy-900 hover:text-white cursor-pointer group"
            >
              <div className="text-2xl font-extrabold tabular-nums text-navy-900 group-hover:text-white">
                {cnt}
              </div>
              <div className="mt-1 text-xs font-semibold text-slate-600 group-hover:text-slate-200">
                {dom}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Interactive Multi-tag matrix */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Tag className="h-4.5 w-4.5 text-navy-800" />
            <h3 className="text-base font-bold text-slate-900">전체 멀티 태그 빈도 매트릭스</h3>
          </div>
          <span className="text-xs text-slate-500">총 {tagStats.length}개 고유 태그</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {tagStats.map(([tag, cnt]) => {
            const intensity = cnt / maxTag;
            const style =
              intensity >= 0.65
                ? 'bg-navy-900 text-white border-navy-900'
                : intensity >= 0.35
                  ? 'bg-sky-50 text-sky-900 border-sky-200 hover:bg-sky-100'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100';
            return (
              <button
                key={tag}
                type="button"
                onClick={() => onApplyFilter({ tag })}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${style}`}
              >
                <span>#{tag}</span>
                <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[10px] font-bold tabular-nums">
                  {cnt}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
