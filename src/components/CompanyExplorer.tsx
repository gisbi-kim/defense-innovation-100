import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  BadgeCheck,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  Filter,
  Globe,
  LayoutGrid,
  Newspaper,
  RotateCcw,
  Search,
  Table2,
  Tag,
  X,
} from 'lucide-react';
import type {
  CohortNumber,
  Company,
  CompanyScale,
  DefenseField,
  DomainType,
  EmployeeBracket,
  FilterState,
  FoundedEra,
  FundingRound,
  ListingStatus,
  OperatingStatus,
  ProductCategory,
  RevenueBracket,
  ValueChainType,
} from '../types/company';
import {
  FIELD_COLORS,
  LISTING_STYLES,
  PRODUCT_CATEGORY_ORDER,
} from '../data/programMeta';

interface CompanyExplorerProps {
  companies: Company[];
  filtered: Company[];
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  onResetFilters: () => void;
  onSelectCompany: (company: Company) => void;
}

type SortKey =
  | 'cohort-asc'
  | 'cohort-desc'
  | 'name-asc'
  | 'revenue-desc'
  | 'revenue-asc'
  | 'employee-desc'
  | 'employee-asc'
  | 'funding-desc'
  | 'funding-asc'
  | 'grant-desc'
  | 'founded-asc'
  | 'founded-desc'
  | 'scale'
  | 'field'
  | 'region'
  | 'listing';

const ALL_COHORTS: CohortNumber[] = [1, 2, 3, 4, 5];
const ALL_FIELDS: DefenseField[] = ['우주', '인공지능', '반도체', '로봇', '드론', '센서', '기타'];
const ALL_DOMAINS: DomainType[] = [
  '우주',
  '공중·드론',
  '지상·기동',
  '해양·수중',
  '전자전·사이버',
  '지휘통제·정보(ISR)',
  '군수·시험/인프라',
];
const ALL_VALUE_CHAINS: ValueChainType[] = [
  '완제품·체계',
  '핵심부품·소부장',
  '반도체·센서',
  'SW·AI 플랫폼',
  '시험·보안·인프라',
];
const ALL_LISTINGS: ListingStatus[] = ['KOSPI', 'KOSDAQ', 'KONEX', '비상장'];
const ALL_FOUNDED_ERAS: FoundedEra[] = ['~2000', '2001~2010', '2011~2015', '2016~2020', '2021~'];
const ALL_OPERATING_STATUSES: OperatingStatus[] = ['영업중', '폐업', '피인수/자회사'];
const ALL_COMPANY_SCALES: CompanyScale[] = ['중견기업', '중소기업', '스타트업·벤처'];
const ALL_REVENUE_BRACKETS: RevenueBracket[] = ['~10억', '10~100억', '100~500억', '500억+'];
const ALL_EMPLOYEE_BRACKETS: EmployeeBracket[] = ['~20명', '21~50명', '51~150명', '151명+'];
const ALL_FUNDING_ROUNDS: FundingRound[] = [
  'Seed',
  'Pre-A',
  'Series A',
  'Series B',
  'Series C+',
  'Pre-IPO',
  '상장(IPO)',
  '비공개/자체자금',
];

function getHostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '링크';
  }
}

function toggleArrayItem<T>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
}

function csvCell(v: string) {
  const s = (v ?? '').replace(/\r?\n/g, ' ');
  if (/[",]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function getFoundedEra(year: number | null): FoundedEra | null {
  if (!year) return null;
  if (year <= 2000) return '~2000';
  if (year <= 2010) return '2001~2010';
  if (year <= 2015) return '2011~2015';
  if (year <= 2020) return '2016~2020';
  return '2021~';
}

export function getRevenueBracket(rev: number | null): RevenueBracket | null {
  if (rev === null) return null;
  if (rev < 10) return '~10억';
  if (rev < 100) return '10~100억';
  if (rev < 500) return '100~500억';
  return '500억+';
}

export function getEmployeeBracket(emp: number | null): EmployeeBracket | null {
  if (emp === null) return null;
  if (emp <= 20) return '~20명';
  if (emp <= 50) return '21~50명';
  if (emp <= 150) return '51~150명';
  return '151명+';
}

export function CompanyExplorer({
  companies,
  filtered,
  filters,
  setFilters,
  onResetFilters,
  onSelectCompany,
}: CompanyExplorerProps) {
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [sortBy, setSortBy] = useState<SortKey>(() =>
    filters.cohorts.length > 0 ? 'founded-desc' : 'cohort-asc'
  );
  // Default expanded per user request
  const [showAdvanced, setShowAdvanced] = useState(true);
  const [showAllTags, setShowAllTags] = useState(false);
  const [tagSearch, setTagSearch] = useState('');

  // When a cohort filter is selected, default sort to newest founded year first
  const cohortKey = filters.cohorts.slice().sort().join(',');
  const prevCohortKeyRef = useRef(cohortKey);
  useEffect(() => {
    if (cohortKey !== prevCohortKeyRef.current) {
      prevCohortKeyRef.current = cohortKey;
      if (cohortKey.length > 0) {
        setSortBy('founded-desc');
      }
    }
  }, [cohortKey]);

  const regionOptions = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of companies) m.set(c.region, (m.get(c.region) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [companies]);

  const statusCounts = useMemo(() => {
    const m = new Map<OperatingStatus, number>();
    for (const c of companies) m.set(c.operatingStatus, (m.get(c.operatingStatus) ?? 0) + 1);
    return m;
  }, [companies]);

  const eraCounts = useMemo(() => {
    const m = new Map<FoundedEra, number>();
    for (const c of companies) {
      const e = getFoundedEra(c.foundedYear);
      if (e) m.set(e, (m.get(e) ?? 0) + 1);
    }
    return m;
  }, [companies]);

  const roundCounts = useMemo(() => {
    const m = new Map<FundingRound, number>();
    for (const c of companies) m.set(c.latestRound, (m.get(c.latestRound) ?? 0) + 1);
    return m;
  }, [companies]);

  const scaleCounts = useMemo(() => {
    const m = new Map<CompanyScale, number>();
    for (const c of companies) m.set(c.companyScale, (m.get(c.companyScale) ?? 0) + 1);
    return m;
  }, [companies]);

  const revenueBracketCounts = useMemo(() => {
    const m = new Map<RevenueBracket, number>();
    for (const c of companies) {
      const b = getRevenueBracket(c.revenueKrw);
      if (b) m.set(b, (m.get(b) ?? 0) + 1);
    }
    return m;
  }, [companies]);

  const employeeBracketCounts = useMemo(() => {
    const m = new Map<EmployeeBracket, number>();
    for (const c of companies) {
      const b = getEmployeeBracket(c.employeeCount);
      if (b) m.set(b, (m.get(b) ?? 0) + 1);
    }
    return m;
  }, [companies]);

  const confirmedGrantCount = useMemo(
    () => companies.filter((c) => c.projectGrantConfirmed).length,
    [companies]
  );

  const tagOptions = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of companies) {
      for (const t of c.tags) m.set(t, (m.get(t) ?? 0) + 1);
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [companies]);

  const visibleTags = useMemo(() => {
    const q = tagSearch.trim().toLowerCase();
    const list = q ? tagOptions.filter(([t]) => t.toLowerCase().includes(q)) : tagOptions;
    if (showAllTags || q) return list;
    return list.slice(0, 14);
  }, [tagOptions, tagSearch, showAllTags]);

  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      switch (sortBy) {
        case 'cohort-asc':
          return (
            a.cohort - b.cohort ||
            (b.foundedYear ?? -1) - (a.foundedYear ?? -1) ||
            a.name.localeCompare(b.name, 'ko')
          );
        case 'cohort-desc':
          return (
            b.cohort - a.cohort ||
            (b.foundedYear ?? -1) - (a.foundedYear ?? -1) ||
            a.name.localeCompare(b.name, 'ko')
          );
        case 'name-asc':
          return a.name.localeCompare(b.name, 'ko');
        case 'field':
          return a.inferredField.localeCompare(b.inferredField, 'ko') || a.cohort - b.cohort;
        case 'region':
          return a.region.localeCompare(b.region, 'ko') || a.name.localeCompare(b.name, 'ko');
        case 'listing': {
          const order: Record<string, number> = { KOSPI: 0, KOSDAQ: 1, KONEX: 2, 비상장: 3 };
          return (
            (order[a.listingStatus] ?? 9) - (order[b.listingStatus] ?? 9) ||
            a.name.localeCompare(b.name, 'ko')
          );
        }
        case 'founded-asc': {
          const ya = a.foundedYear ?? 9999;
          const yb = b.foundedYear ?? 9999;
          return ya - yb || a.name.localeCompare(b.name, 'ko');
        }
        case 'founded-desc': {
          const ya = a.foundedYear ?? -1;
          const yb = b.foundedYear ?? -1;
          return yb - ya || a.name.localeCompare(b.name, 'ko');
        }
        case 'funding-desc': {
          const fa = a.totalFundingKrw ?? -1;
          const fb = b.totalFundingKrw ?? -1;
          return fb - fa || a.name.localeCompare(b.name, 'ko');
        }
        case 'funding-asc': {
          const fa = a.totalFundingKrw ?? 1e12;
          const fb = b.totalFundingKrw ?? 1e12;
          return fa - fb || a.name.localeCompare(b.name, 'ko');
        }
        case 'revenue-desc': {
          const ra = a.revenueKrw ?? -1;
          const rb = b.revenueKrw ?? -1;
          return rb - ra || a.name.localeCompare(b.name, 'ko');
        }
        case 'revenue-asc': {
          const ra = a.revenueKrw ?? 1e12;
          const rb = b.revenueKrw ?? 1e12;
          return ra - rb || a.name.localeCompare(b.name, 'ko');
        }
        case 'employee-desc': {
          const ea = a.employeeCount ?? -1;
          const eb = b.employeeCount ?? -1;
          return eb - ea || a.name.localeCompare(b.name, 'ko');
        }
        case 'employee-asc': {
          const ea = a.employeeCount ?? 1e12;
          const eb = b.employeeCount ?? 1e12;
          return ea - eb || a.name.localeCompare(b.name, 'ko');
        }
        case 'grant-desc': {
          const ga = a.projectGrantConfirmed && a.projectGrantAmountKrw ? a.projectGrantAmountKrw : -1;
          const gb = b.projectGrantConfirmed && b.projectGrantAmountKrw ? b.projectGrantAmountKrw : -1;
          return gb - ga || a.name.localeCompare(b.name, 'ko');
        }
        case 'scale': {
          const order: Record<string, number> = { 중견기업: 0, 중소기업: 1, '스타트업·벤처': 2 };
          return (
            (order[a.companyScale] ?? 9) - (order[b.companyScale] ?? 9) ||
            (b.revenueKrw ?? -1) - (a.revenueKrw ?? -1) ||
            a.name.localeCompare(b.name, 'ko')
          );
        }
      }
    });
    return copy;
  }, [filtered, sortBy]);

  const activeFilterCount =
    filters.cohorts.length +
    filters.fields.length +
    filters.productCategories.length +
    filters.domains.length +
    filters.valueChains.length +
    filters.listings.length +
    filters.regions.length +
    filters.foundedEras.length +
    filters.operatingStatuses.length +
    filters.fundingRounds.length +
    filters.companyScales.length +
    filters.revenueBrackets.length +
    filters.employeeBrackets.length +
    (filters.confirmedGrantOnly ? 1 : 0) +
    filters.tags.length +
    (filters.hasWebsiteOnly ? 1 : 0) +
    (filters.search.trim() ? 1 : 0);

  const exportCSV = () => {
    const header = [
      'ID', '기수', '선정연도', '기업명', '영문명', '설립연도', '영업상태', '영업상태비고',
      '기업규모', '최근연매출(억원)', '매출기준연도', '임직원수(명)', '직원기준연도',
      '공식분야', '통합/추정분야', '제품군', '운용도메인', '가치사슬', '상장여부', '종목코드',
      '누적투자유치(억원)', '최근투자단계', '투자요약', '기업가치/시총참고',
      '방산혁신과제협약액(억원)', '협약액확인여부', '과제지원요약',
      '지역', '상세소재지', '공식제안기술', '사업요약', '핵심제품', '멀티태그', '공식사이트',
      '기사1_제목', '기사1_매체', '기사1_URL', '기사2_제목', '기사2_매체', '기사2_URL',
    ];
    const rows = sorted.map((c) => [
      c.id, String(c.cohort), String(c.year), c.name, c.englishName,
      c.foundedYear ? String(c.foundedYear) : '', c.operatingStatus, c.operatingNote,
      c.companyScale,
      c.revenueKrw !== null ? String(c.revenueKrw) : '', c.revenueYear,
      c.employeeCount !== null ? String(c.employeeCount) : '', c.employeeYear,
      c.officialField, c.inferredField, c.productCategory, c.domains.join(' | '),
      c.valueChain, c.listingStatus, c.stockCode,
      c.totalFundingKrw !== null ? String(c.totalFundingKrw) : '',
      c.latestRound, c.fundingSummary, c.valuationSummary,
      c.projectGrantAmountKrw !== null ? String(c.projectGrantAmountKrw) : '',
      c.projectGrantConfirmed ? '확인' : '비공개(한도표기)',
      c.projectGrantSummary,
      c.region, c.cityDetail, c.proposedTech, c.summary,
      c.keyProducts.join(' | '), c.tags.join(' | '), c.website,
      c.articles[0]?.title ?? '', c.articles[0]?.outlet ?? '', c.articles[0]?.url ?? '',
      c.articles[1]?.title ?? '', c.articles[1]?.outlet ?? '', c.articles[1]?.url ?? '',
    ]);
    const csv =
      '\uFEFF' + [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `방산혁신기업100_1~5기_${sorted.length}개사.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(sorted, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `방산혁신기업100_1~5기_${sorted.length}개사.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Filter Panel */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        {/* Search + toolbar */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              placeholder="기업명, 영문명, 설립연도, 제안기술, 제품, 투자, 태그, 지역 검색..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50/60 py-2.5 pr-9 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-800/10"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => setFilters((f) => ({ ...f, search: '' }))}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
                aria-label="검색어 지우기"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer ${
                showAdvanced
                  ? 'border-navy-900 bg-navy-900 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              상세 분류 필터
              {showAdvanced ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>

            <div className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5">
              <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
              <select
                aria-label="정렬 기준"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="bg-transparent py-1 text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="cohort-asc">기수 오름차순 (1→5기)</option>
                <option value="cohort-desc">기수 내림차순 (5→1기)</option>
                <option value="name-asc">기업명 가나다순</option>
                <option value="revenue-desc">매출액 높은순</option>
                <option value="revenue-asc">매출액 낮은순</option>
                <option value="employee-desc">직원수 많은순</option>
                <option value="employee-asc">직원수 적은순</option>
                <option value="funding-desc">누적투자금 높은순</option>
                <option value="funding-asc">누적투자금 낮은순</option>
                <option value="grant-desc">과제 협약액 높은순</option>
                <option value="founded-asc">설립연도 오래된순</option>
                <option value="founded-desc">설립연도 최신순</option>
                <option value="scale">기업규모순 (중견→벤처)</option>
                <option value="field">분야별</option>
                <option value="listing">상장 여부순</option>
                <option value="region">지역별</option>
              </select>
            </div>

            <div className="inline-flex rounded-xl border border-slate-300 bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white text-navy-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" /> 테이블
              </button>
              <button
                type="button"
                onClick={() => setViewMode('card')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  viewMode === 'card'
                    ? 'bg-white text-navy-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" /> 카드
              </button>
            </div>
          </div>
        </div>

        {/* Quick cohort & field filter row */}
        <div className="mt-3.5 flex flex-col gap-2.5 border-t border-slate-100 pt-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-bold text-slate-500">기수</span>
            {ALL_COHORTS.map((c) => {
              const active = filters.cohorts.includes(c);
              const year = 2021 + c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() =>
                    setFilters((f) => ({ ...f, cohorts: toggleArrayItem(f.cohorts, c) }))
                  }
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'border-navy-900 bg-navy-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  {c}기 <span className={`text-[10px] ${active ? 'text-slate-300' : 'text-slate-400'}`}>({year})</span>
                </button>
              );
            })}

            <span className="mx-1.5 hidden h-4 w-px bg-slate-200 sm:inline-block" />
            <span className="mr-1 text-[11px] font-bold text-slate-500">분야</span>
            {ALL_FIELDS.map((field) => {
              const active = filters.fields.includes(field);
              const fc = FIELD_COLORS[field];
              return (
                <button
                  key={field}
                  type="button"
                  onClick={() =>
                    setFilters((f) => ({ ...f, fields: toggleArrayItem(f.fields, field) }))
                  }
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'border-navy-900 bg-navy-900 text-white'
                      : `${fc.bg} ${fc.text} ${fc.border} hover:opacity-85`
                  }`}
                >
                  {field}
                </button>
              );
            })}
          </div>
        </div>

        {/* Always-open-by-default advanced facets */}
        {showAdvanced && (
          <div className="mt-3.5 grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <div className="mb-2 text-[11px] font-bold text-slate-600">제품군 분류 (9대)</div>
              <div className="flex flex-wrap gap-1">
                {PRODUCT_CATEGORY_ORDER.map((pc: ProductCategory) => {
                  const active = filters.productCategories.includes(pc);
                  return (
                    <button
                      key={pc}
                      type="button"
                      onClick={() =>
                        setFilters((f) => ({
                          ...f,
                          productCategories: toggleArrayItem(f.productCategories, pc),
                        }))
                      }
                      className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? 'border-navy-900 bg-navy-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {pc}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-bold text-slate-600">운용 · 전장 도메인</div>
              <div className="flex flex-wrap gap-1">
                {ALL_DOMAINS.map((d) => {
                  const active = filters.domains.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() =>
                        setFilters((f) => ({ ...f, domains: toggleArrayItem(f.domains, d) }))
                      }
                      className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? 'border-sky-700 bg-sky-700 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
              <div className="mt-2.5 mb-1.5 text-[11px] font-bold text-slate-600">가치사슬</div>
              <div className="flex flex-wrap gap-1">
                {ALL_VALUE_CHAINS.map((vc) => {
                  const active = filters.valueChains.includes(vc);
                  return (
                    <button
                      key={vc}
                      type="button"
                      onClick={() =>
                        setFilters((f) => ({
                          ...f,
                          valueChains: toggleArrayItem(f.valueChains, vc),
                        }))
                      }
                      className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? 'border-indigo-700 bg-indigo-700 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {vc}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-bold text-slate-600">본사 권역 · 상장 여부</div>
              <div className="flex flex-wrap gap-1">
                {regionOptions.map(([reg, cnt]) => {
                  const active = filters.regions.includes(reg);
                  return (
                    <button
                      key={reg}
                      type="button"
                      onClick={() =>
                        setFilters((f) => ({ ...f, regions: toggleArrayItem(f.regions, reg) }))
                      }
                      className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? 'border-amber-700 bg-amber-700 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {reg} <span className="opacity-70">{cnt}</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1">
                {ALL_LISTINGS.map((ls) => {
                  const active = filters.listings.includes(ls);
                  return (
                    <button
                      key={ls}
                      type="button"
                      onClick={() =>
                        setFilters((f) => ({ ...f, listings: toggleArrayItem(f.listings, ls) }))
                      }
                      className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? 'border-emerald-700 bg-emerald-700 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {ls}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row 2 inside advanced panel: Founded era, Operating status, Funding round */}
            <div>
              <div className="mb-2 text-[11px] font-bold text-slate-600">설립연대</div>
              <div className="flex flex-wrap gap-1">
                {ALL_FOUNDED_ERAS.map((era) => {
                  const active = filters.foundedEras.includes(era);
                  const cnt = eraCounts.get(era) ?? 0;
                  return (
                    <button
                      key={era}
                      type="button"
                      onClick={() =>
                        setFilters((f) => ({
                          ...f,
                          foundedEras: toggleArrayItem(f.foundedEras, era),
                        }))
                      }
                      className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? 'border-navy-900 bg-navy-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {era} <span className="opacity-70">{cnt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-bold text-slate-600">영업상태 · 과제 협약액</div>
              <div className="flex flex-wrap gap-1">
                {ALL_OPERATING_STATUSES.map((st) => {
                  const active = filters.operatingStatuses.includes(st);
                  const cnt = statusCounts.get(st) ?? 0;
                  const activeStyle =
                    st === '폐업'
                      ? 'border-rose-700 bg-rose-700 text-white'
                      : st === '피인수/자회사'
                        ? 'border-amber-600 bg-amber-600 text-white'
                        : 'border-emerald-700 bg-emerald-700 text-white';
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() =>
                        setFilters((f) => ({
                          ...f,
                          operatingStatuses: toggleArrayItem(f.operatingStatuses, st),
                        }))
                      }
                      className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? activeStyle
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {st} <span className="opacity-70">{cnt}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() =>
                    setFilters((f) => ({ ...f, confirmedGrantOnly: !f.confirmedGrantOnly }))
                  }
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    filters.confirmedGrantOnly
                      ? 'border-teal-700 bg-teal-700 text-white'
                      : 'border-teal-200 bg-teal-50 text-teal-800 hover:border-teal-400'
                  }`}
                >
                  <BadgeCheck className="h-3 w-3" />
                  협약액 확인 과제만 <span className="opacity-75">{confirmedGrantCount}</span>
                </button>
              </div>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-bold text-slate-600">투자 단계 (전체 누적 기준)</div>
              <div className="flex flex-wrap gap-1">
                {ALL_FUNDING_ROUNDS.map((fr) => {
                  const cnt = roundCounts.get(fr) ?? 0;
                  if (cnt === 0) return null;
                  const active = filters.fundingRounds.includes(fr);
                  return (
                    <button
                      key={fr}
                      type="button"
                      onClick={() =>
                        setFilters((f) => ({
                          ...f,
                          fundingRounds: toggleArrayItem(f.fundingRounds, fr),
                        }))
                      }
                      className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? 'border-sky-800 bg-sky-800 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {fr} <span className="opacity-70">{cnt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            {/* Row 3 inside advanced panel: Company Scale, Revenue Bracket, Employee Bracket */}
            <div>
              <div className="mb-2 text-[11px] font-bold text-slate-600">기업규모</div>
              <div className="flex flex-wrap gap-1">
                {ALL_COMPANY_SCALES.map((sc) => {
                  const active = filters.companyScales.includes(sc);
                  const cnt = scaleCounts.get(sc) ?? 0;
                  return (
                    <button
                      key={sc}
                      type="button"
                      onClick={() =>
                        setFilters((f) => ({
                          ...f,
                          companyScales: toggleArrayItem(f.companyScales, sc),
                        }))
                      }
                      className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? 'border-violet-800 bg-violet-800 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {sc} <span className="opacity-70">{cnt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-bold text-slate-600">최근 연매출 구간</div>
              <div className="flex flex-wrap gap-1">
                {ALL_REVENUE_BRACKETS.map((rb) => {
                  const active = filters.revenueBrackets.includes(rb);
                  const cnt = revenueBracketCounts.get(rb) ?? 0;
                  return (
                    <button
                      key={rb}
                      type="button"
                      onClick={() =>
                        setFilters((f) => ({
                          ...f,
                          revenueBrackets: toggleArrayItem(f.revenueBrackets, rb),
                        }))
                      }
                      className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? 'border-navy-900 bg-navy-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {rb} <span className="opacity-70">{cnt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-bold text-slate-600">임직원 수 구간</div>
              <div className="flex flex-wrap gap-1">
                {ALL_EMPLOYEE_BRACKETS.map((eb) => {
                  const active = filters.employeeBrackets.includes(eb);
                  const cnt = employeeBracketCounts.get(eb) ?? 0;
                  return (
                    <button
                      key={eb}
                      type="button"
                      onClick={() =>
                        setFilters((f) => ({
                          ...f,
                          employeeBrackets: toggleArrayItem(f.employeeBrackets, eb),
                        }))
                      }
                      className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? 'border-sky-800 bg-sky-800 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {eb} <span className="opacity-70">{cnt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
        <div className="mt-3.5 border-t border-slate-100 pt-3.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600">
                <Tag className="h-3.5 w-3.5" /> 멀티 태그
              </span>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setFilters((f) => ({ ...f, tagMode: 'AND' }))}
                  className={`rounded-md px-2 py-0.5 transition cursor-pointer ${
                    filters.tagMode === 'AND'
                      ? 'bg-navy-900 text-white'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  AND (모두)
                </button>
                <button
                  type="button"
                  onClick={() => setFilters((f) => ({ ...f, tagMode: 'OR' }))}
                  className={`rounded-md px-2 py-0.5 transition cursor-pointer ${
                    filters.tagMode === 'OR'
                      ? 'bg-navy-900 text-white'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  OR (하나라도)
                </button>
              </div>
              <input
                type="text"
                value={tagSearch}
                onChange={(e) => setTagSearch(e.target.value)}
                placeholder="태그 검색..."
                className="w-32 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] focus:border-navy-800 focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowAllTags((v) => !v)}
              className="text-[11px] font-semibold text-navy-800 hover:underline cursor-pointer"
            >
              {showAllTags ? '인기 태그만 보기' : `전체 태그 펼치기 (${tagOptions.length})`}
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {visibleTags.map(([tag, cnt]) => {
              const active = filters.tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    setFilters((f) => ({ ...f, tags: toggleArrayItem(f.tags, tag) }))
                  }
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    active
                      ? 'border-navy-900 bg-navy-900 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900'
                  }`}
                >
                  <span>#{tag}</span>
                  <span className={`text-[10px] tabular-nums ${active ? 'text-sky-200' : 'text-slate-400'}`}>
                    {cnt}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active summary + export row */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-600">
              검색 결과 <strong className="font-bold text-navy-900 tabular-nums">{sorted.length}</strong> /{' '}
              <span className="tabular-nums">{companies.length}</span>개사
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" /> 필터 초기화 ({activeFilterCount})
              </button>
            )}
            {filters.tags.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() =>
                  setFilters((f) => ({ ...f, tags: f.tags.filter((x) => x !== t) }))
                }
                className="inline-flex items-center gap-1 rounded-full bg-navy-900 px-2.5 py-0.5 text-[11px] font-semibold text-white cursor-pointer"
              >
                #{t} <X className="h-3 w-3" />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportCSV}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" /> CSV
            </button>
            <button
              type="button"
              onClick={exportJSON}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" /> JSON
            </button>
          </div>
        </div>
      </section>

      {/* Results View */}
      {sorted.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <div className="text-base font-bold text-slate-800">조건에 일치하는 기업이 없습니다.</div>
          <p className="mt-1 text-xs text-slate-500">
            태그 조합 모드를 <strong>OR</strong>로 바꾸거나 일부 필터를 해제해 보세요.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> 모든 필터 초기화
          </button>
        </div>
      ) : viewMode === 'table' ? (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-2 text-[11px] text-slate-500">
            <span>
              행 클릭 시 상세 정보·기업가치·과제 지원·연관 기업 드로어가 열립니다.
            </span>
            <span>
              ※ 과제 지원금 기준: <strong>최장 5년·정부출연금 최대 50억 한도</strong> (방사청·국기연은 개별 협약액 일괄 비공개 → 공시/보도 확인 건만 금액 표기)
            </span>
          </div>
          <div className="table-scroll overflow-x-auto">
            <table className="w-full min-w-[1220px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-600">
                  <th className="w-14 px-2.5 py-3 text-center">기수</th>
                  <th className="w-52 px-3 py-3">기업명 · 설립 · 사이트</th>
                  <th className="w-22 px-2.5 py-3">분야</th>
                  <th className="w-36 px-2.5 py-3">제품군 / 가치사슬</th>
                  <th className="w-28 px-2.5 py-3">규모 · 매출 · 직원</th>
                  <th className="w-24 px-2.5 py-3">본사 권역</th>
                  <th
                    className="w-48 px-3 py-3"
                    title="상단: 기업 전체 누적 투자유치·기업가치 / 하단: 방산혁신기업 100 전용 R&D 과제 협약액"
                  >
                    투자 · 과제지원
                  </th>
                  <th className="min-w-[230px] px-3 py-3">핵심 기술 · 멀티 태그</th>
                  <th className="w-64 px-3 py-3">주요 기사 (Outlink)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sorted.map((c) => {
                  const fc = FIELD_COLORS[c.inferredField] ?? FIELD_COLORS['기타'];
                  const ls = LISTING_STYLES[c.listingStatus] ?? LISTING_STYLES['비상장'];
                  const isClosed = c.operatingStatus === '폐업';
                  const isAcquired = c.operatingStatus === '피인수/자회사';
                  return (
                    <tr
                      key={c.id}
                      onClick={() => onSelectCompany(c)}
                      className={`cursor-pointer align-top transition-colors ${
                        isClosed ? 'bg-rose-50/20 hover:bg-rose-50/40' : 'hover:bg-sky-50/40'
                      }`}
                    >
                      <td className="px-3 py-3 text-center">
                        <span className="inline-flex flex-col items-center rounded-md bg-slate-100 px-1.5 py-1 font-bold text-slate-800">
                          <span>{c.cohort}기</span>
                          <span className="text-[10px] font-normal text-slate-500">{c.year}</span>
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-bold text-slate-900">{c.name}</div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                          {c.foundedYear ? (
                            <span className="font-medium text-slate-600 tabular-nums">
                              설립 {c.foundedYear}년
                            </span>
                          ) : (
                            <span>설립 미확인</span>
                          )}
                          {c.englishName && (
                            <span className="truncate max-w-[110px]">· {c.englishName}</span>
                          )}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1">
                          {isClosed && (
                            <span className="inline-block rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
                              폐업 확인
                            </span>
                          )}
                          {isAcquired && (
                            <span className="inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                              피인수·자회사
                            </span>
                          )}
                          {c.note && !c.note.includes('폐업') && (
                            <span className="inline-block rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-semibold text-sky-800">
                              동명 법인 구분
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5" onClick={(e) => e.stopPropagation()}>
                          {c.website ? (
                            <a
                              href={c.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={c.website}
                              className="inline-flex max-w-[180px] items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-navy-800 transition hover:border-navy-800 hover:bg-navy-900 hover:text-white"
                            >
                              <Globe className="h-2.5 w-2.5 shrink-0" />
                              <span className="truncate">{getHostname(c.website)}</span>
                              <ExternalLink className="h-2.5 w-2.5 shrink-0 opacity-70" />
                            </a>
                          ) : (
                            <span
                              className={`text-[10px] ${
                                isClosed ? 'font-medium text-rose-600' : 'text-slate-300'
                              }`}
                            >
                              {isClosed ? '폐업·미운영' : '사이트 미확인'}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold ${fc.bg} ${fc.text} ${fc.border}`}
                        >
                          {c.inferredField}
                        </span>
                        {c.officialField === '미표기' && (
                          <div className="mt-1 text-[10px] text-slate-400">공고 미표기(추정)</div>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-semibold text-slate-800">{c.productCategory}</div>
                        <div className="mt-0.5 text-[11px] text-slate-500">{c.valueChain}</div>
                      </td>
                      <td className="px-2.5 py-3">
                        <div className="flex flex-wrap items-center gap-1">
                          <span
                            className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-semibold ${ls}`}
                          >
                            {c.listingStatus}
                          </span>
                          <span className="inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                            {c.companyScale === '스타트업·벤처' ? '벤처' : c.companyScale.replace('기업', '')}
                          </span>
                        </div>
                        <div className="mt-1 space-y-0.5 text-[10px] text-slate-600 tabular-nums">
                          <div>
                            매출{' '}
                            <strong className="font-semibold text-slate-800">
                              {c.revenueKrw !== null ? `${c.revenueKrw.toLocaleString()}억` : '비공개'}
                            </strong>
                          </div>
                          <div>
                            직원{' '}
                            <strong className="font-semibold text-slate-800">
                              {c.employeeCount !== null ? `${c.employeeCount.toLocaleString()}명` : '미확인'}
                            </strong>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFilters((f) => ({
                              ...f,
                              regions: toggleArrayItem(f.regions, c.region),
                            }));
                          }}
                          className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-bold transition cursor-pointer ${
                            filters.regions.includes(c.region)
                              ? 'border-amber-700 bg-amber-700 text-white'
                              : 'border-amber-200 bg-amber-50 text-amber-900 hover:border-amber-400 hover:bg-amber-100'
                          }`}
                          title={`${c.region} 권역 필터 토글`}
                        >
                          {c.region}
                        </button>
                        <div className="mt-1 text-[11px] leading-snug text-slate-600">
                          {c.cityDetail || c.region}
                        </div>
                      </td>
                      {/* Funding & Project Grant Column */}
                      <td className="px-3 py-3">
                        <div className="text-[11px] font-semibold text-slate-900">
                          {c.totalFundingKrw !== null ? (
                            <span className="tabular-nums">
                              누적 {c.totalFundingKrw.toLocaleString()}억{' '}
                              <span className="font-normal text-slate-500">({c.latestRound})</span>
                            </span>
                          ) : (
                            <span className="text-slate-600">{c.fundingSummary}</span>
                          )}
                        </div>
                        {c.valuationSummary && c.valuationSummary !== '비공개' && (
                          <div className="mt-0.5 line-clamp-1 text-[10px] text-slate-500" title={c.valuationSummary}>
                            {c.valuationSummary}
                          </div>
                        )}
                        <div className="mt-1.5">
                          {c.projectGrantConfirmed && c.projectGrantAmountKrw !== null ? (
                            <span
                              title={c.projectGrantSummary}
                              className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800"
                            >
                              <BadgeCheck className="h-2.5 w-2.5" />
                              과제 협약 {c.projectGrantAmountKrw.toLocaleString()}억
                            </span>
                          ) : (
                            <span
                              title="방산혁신기업 100 전용 R&D: 최대 5년·50억 한도 (개별 협약액 비공개)"
                              className="inline-block rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600"
                            >
                              최대 50억 한도 (비공개)
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <p className="line-clamp-2 text-[11px] leading-4.5 text-slate-600">
                          {c.proposedTech || c.summary}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {c.tags.slice(0, 3).map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setFilters((f) => ({
                                  ...f,
                                  tags: toggleArrayItem(f.tags, t),
                                }));
                              }}
                              className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold transition cursor-pointer ${
                                filters.tags.includes(t)
                                  ? 'bg-navy-900 text-white'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              #{t}
                            </button>
                          ))}
                          {c.tags.length > 3 && (
                            <span className="px-1 py-0.5 text-[10px] text-slate-400">
                              +{c.tags.length - 3}
                            </span>
                          )}
                        </div>
                      </td>
                      {/* Major articles Outlink cell */}
                      <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                        {c.articles.length > 0 ? (
                          <div className="space-y-1.5">
                            {c.articles.slice(0, 2).map((art, i) => (
                              <a
                                key={art.url}
                                href={art.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={`${art.outlet}: ${art.title}`}
                                className="group flex items-start gap-1.5 rounded-md border border-slate-100 bg-slate-50/70 px-2 py-1 text-[11px] leading-snug text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-navy-900"
                              >
                                <Newspaper className="mt-0.5 h-3 w-3 shrink-0 text-slate-400 group-hover:text-sky-600" />
                                <span className="line-clamp-1 flex-1">
                                  <strong className="font-semibold text-slate-800">
                                    {art.outlet || `기사${i + 1}`}
                                  </strong>{' '}
                                  · {art.title}
                                </span>
                                <ExternalLink className="mt-0.5 h-2.5 w-2.5 shrink-0 opacity-50 group-hover:opacity-100" />
                              </a>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-300">미확인</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((c) => {
            const fc = FIELD_COLORS[c.inferredField] ?? FIELD_COLORS['기타'];
            const ls = LISTING_STYLES[c.listingStatus] ?? LISTING_STYLES['비상장'];
            const isClosed = c.operatingStatus === '폐업';
            const isAcquired = c.operatingStatus === '피인수/자회사';
            return (
              <article
                key={c.id}
                onClick={() => onSelectCompany(c)}
                className={`flex cursor-pointer flex-col rounded-2xl border p-4 shadow-xs transition hover:border-navy-800/40 hover:shadow-md ${
                  isClosed ? 'border-rose-200 bg-rose-50/30' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-navy-900 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {c.cohort}기
                    </span>
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${fc.bg} ${fc.text} ${fc.border}`}
                    >
                      {c.officialField === '미표기' ? `추정:${c.inferredField}` : c.inferredField}
                    </span>
                    <span className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${ls}`}>
                      {c.listingStatus}
                    </span>
                    {isClosed && (
                      <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
                        폐업
                      </span>
                    )}
                    {isAcquired && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        피인수
                      </span>
                    )}
                  </div>
                  <span className="shrink-0 text-[11px] font-medium text-slate-500">
                    {c.region}
                  </span>
                </div>

                <div className="mt-2.5 flex items-baseline justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900">{c.name}</h3>
                  {c.foundedYear && (
                    <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                      설립 {c.foundedYear}
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-xs font-medium text-slate-500">
                  {c.productCategory} · {c.valueChain}
                </div>

                <div className="mt-2.5 space-y-1 rounded-lg bg-slate-50 px-2.5 py-2 text-[11px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">규모</span>
                    <span className="truncate font-semibold text-slate-800 tabular-nums">
                      {c.companyScale} · 매출 {c.revenueKrw !== null ? `${c.revenueKrw.toLocaleString()}억` : '비공개'} · 직원{' '}
                      {c.employeeCount !== null ? `${c.employeeCount}명` : '미확인'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">투자</span>
                    <span className="truncate font-semibold text-slate-800">
                      {c.totalFundingKrw !== null
                        ? `누적 ${c.totalFundingKrw.toLocaleString()}억 (${c.latestRound})`
                        : c.fundingSummary}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">과제</span>
                    <span
                      className={`truncate font-semibold ${
                        c.projectGrantConfirmed ? 'text-emerald-700' : 'text-slate-600'
                      }`}
                    >
                      {c.projectGrantConfirmed && c.projectGrantAmountKrw !== null
                        ? `협약 ${c.projectGrantAmountKrw.toLocaleString()}억`
                        : '최대 50억 한도 (비공개)'}
                    </span>
                  </div>
                </div>

                <p className="mt-2.5 line-clamp-2 flex-1 text-xs leading-5 text-slate-600">
                  {c.proposedTech || c.summary}
                </p>

                <div className="mt-3 flex flex-wrap gap-1">
                  {c.tags.slice(0, 4).map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                    >
                      #{t}
                    </span>
                  ))}
                </div>

                <div
                  className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  {c.website ? (
                    <a
                      href={c.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-navy-800 hover:bg-navy-900 hover:text-white"
                    >
                      <Globe className="h-3 w-3" /> 사이트
                    </a>
                  ) : isClosed ? (
                    <span className="text-[11px] font-medium text-rose-600">폐업·미운영</span>
                  ) : null}
                  {c.articles.slice(0, 2).map((art, i) => (
                    <a
                      key={art.url}
                      href={art.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={art.title}
                      className="inline-flex max-w-[140px] items-center gap-1 rounded-md border border-sky-200 bg-sky-50 px-2 py-1 text-[11px] font-semibold text-sky-900 hover:bg-sky-100"
                    >
                      <Newspaper className="h-3 w-3 shrink-0" />
                      <span className="truncate">{art.outlet || `기사${i + 1}`}</span>
                    </a>
                  ))}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
