import { useMemo, useState } from 'react';
import companiesData from './data/companies.json';
import type {
  ActiveTab,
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
  ProductCategory,
  RevenueBracket,
  ValueChainType,
} from './types/company';
import { HeaderNav } from './components/HeaderNav';
import {
  CompanyExplorer,
  getEmployeeBracket,
  getFoundedEra,
  getRevenueBracket,
} from './components/CompanyExplorer';
import { CompanyDetailDrawer } from './components/CompanyDetailDrawer';
import { ProgramOverview } from './components/ProgramOverview';
import { HistoryTimeline } from './components/HistoryTimeline';
import { AnalyticsSection } from './components/AnalyticsSection';
import { KoreaRegionMap } from './components/KoreaRegionMap';

const INITIAL_FILTERS: FilterState = {
  search: '',
  cohorts: [],
  fields: [],
  productCategories: [],
  domains: [],
  valueChains: [],
  listings: [],
  regions: [],
  foundedEras: [],
  operatingStatuses: [],
  fundingRounds: [],
  companyScales: [],
  revenueBrackets: [],
  employeeBrackets: [],
  confirmedGrantOnly: false,
  tags: [],
  tagMode: 'AND',
  hasWebsiteOnly: false,
};

const COMPANIES = companiesData as Company[];

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('explorer');
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [homeResetKey, setHomeResetKey] = useState(0);

  const filtered = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return COMPANIES.filter((c) => {
      if (filters.cohorts.length > 0 && !filters.cohorts.includes(c.cohort)) return false;
      if (filters.fields.length > 0 && !filters.fields.includes(c.inferredField)) return false;
      if (
        filters.productCategories.length > 0 &&
        !filters.productCategories.includes(c.productCategory)
      )
        return false;
      if (
        filters.domains.length > 0 &&
        !filters.domains.some((d) => c.domains.includes(d))
      )
        return false;
      if (
        filters.valueChains.length > 0 &&
        !filters.valueChains.includes(c.valueChain)
      )
        return false;
      if (
        filters.listings.length > 0 &&
        !filters.listings.includes(c.listingStatus)
      )
        return false;
      if (filters.regions.length > 0 && !filters.regions.includes(c.region)) return false;
      if (filters.foundedEras.length > 0) {
        const era = getFoundedEra(c.foundedYear);
        if (!era || !filters.foundedEras.includes(era)) return false;
      }
      if (
        filters.operatingStatuses.length > 0 &&
        !filters.operatingStatuses.includes(c.operatingStatus)
      )
        return false;
      if (
        filters.fundingRounds.length > 0 &&
        !filters.fundingRounds.includes(c.latestRound)
      )
        return false;
      if (
        filters.companyScales.length > 0 &&
        !filters.companyScales.includes(c.companyScale)
      )
        return false;
      if (filters.revenueBrackets.length > 0) {
        const rb = getRevenueBracket(c.revenueKrw);
        if (!rb || !filters.revenueBrackets.includes(rb)) return false;
      }
      if (filters.employeeBrackets.length > 0) {
        const eb = getEmployeeBracket(c.employeeCount);
        if (!eb || !filters.employeeBrackets.includes(eb)) return false;
      }
      if (filters.confirmedGrantOnly && !c.projectGrantConfirmed) return false;
      if (filters.hasWebsiteOnly && !c.website) return false;

      if (filters.tags.length > 0) {
        if (filters.tagMode === 'AND') {
          if (!filters.tags.every((t) => c.tags.includes(t))) return false;
        } else {
          if (!filters.tags.some((t) => c.tags.includes(t))) return false;
        }
      }

      if (q) {
        const hay = [
          c.name,
          c.englishName,
          c.foundedYear ? String(c.foundedYear) : '',
          c.operatingStatus,
          c.operatingNote,
          c.officialField,
          c.inferredField,
          c.productCategory,
          c.valueChain,
          c.region,
          c.cityDetail,
          c.stockCode,
          c.latestRound,
          c.fundingSummary,
          c.valuationSummary,
          c.projectGrantSummary,
          c.proposedTech,
          c.summary,
          c.note ?? '',
          ...c.keyProducts,
          ...c.tags,
          ...c.domains,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [filters]);

  const resetFilters = () => setFilters(INITIAL_FILTERS);

  const handleGoHome = () => {
    setActiveTab('explorer');
    setFilters(INITIAL_FILTERS);
    setSelectedCompany(null);
    setHomeResetKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplyAnalyticsFilter = (patch: {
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
    revenueBracket?: RevenueBracket;
    employeeBracket?: EmployeeBracket;
    tag?: string;
  }) => {
    setFilters({
      ...INITIAL_FILTERS,
      cohorts: patch.cohort ? [patch.cohort] : [],
      fields: patch.field ? [patch.field] : [],
      productCategories: patch.productCategory ? [patch.productCategory] : [],
      domains: patch.domain ? [patch.domain] : [],
      valueChains: patch.valueChain ? [patch.valueChain] : [],
      listings: patch.listing ? [patch.listing] : [],
      regions: patch.region ? [patch.region] : [],
      foundedEras: patch.foundedEra ? [patch.foundedEra] : [],
      fundingRounds: patch.fundingRound ? [patch.fundingRound] : [],
      companyScales: patch.companyScale ? [patch.companyScale] : [],
      revenueBrackets: patch.revenueBracket ? [patch.revenueBracket] : [],
      employeeBrackets: patch.employeeBracket ? [patch.employeeBracket] : [],
      tags: patch.tag ? [patch.tag] : [],
    });
    setActiveTab('explorer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHighlightCompany = (name: string) => {
    setFilters({ ...INITIAL_FILTERS, search: name });
    setActiveTab('explorer');
    const exact = COMPANIES.find((c) => c.name === name);
    if (exact) setSelectedCompany(exact);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <HeaderNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onGoHome={handleGoHome}
        filteredCount={filtered.length}
        totalCount={COMPANIES.length}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'explorer' && (
          <CompanyExplorer
            key={homeResetKey}
            companies={COMPANIES}
            filtered={filtered}
            filters={filters}
            setFilters={setFilters}
            onResetFilters={resetFilters}
            onSelectCompany={setSelectedCompany}
          />
        )}

        {activeTab === 'map' && (
          <KoreaRegionMap
            companies={COMPANIES}
            onSelectCompany={setSelectedCompany}
            onFilterByRegion={(region) => handleApplyAnalyticsFilter({ region })}
          />
        )}

        {activeTab === 'program' && (
          <ProgramOverview onGoToExplorer={() => setActiveTab('explorer')} />
        )}

        {activeTab === 'history' && (
          <HistoryTimeline
            onFilterCohort={(cohort) => handleApplyAnalyticsFilter({ cohort })}
            onHighlightCompany={handleHighlightCompany}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsSection
            companies={COMPANIES}
            onApplyFilter={handleApplyAnalyticsFilter}
            onSelectCompany={setSelectedCompany}
            onOpenMap={() => setActiveTab('map')}
          />
        )}
      </main>

      <footer className="mt-8 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <strong>방산혁신기업 100 아카이브</strong> · 방위사업청 공식 공고(1~3기 총괄표, 공고
            제2025-147호, 공고 제2026-124호) 원문 기준 102개사 전수조사 데이터.
          </div>
          <div>
            투자유치·기업가치·과제 협약액·설립연도·영업상태는 공개 DB·공시·언론 보도 기준이며,
            개별 R&amp;D 과제 협약액은 일괄 비공개 원칙에 따라 확인된 건만 표기합니다.
          </div>
        </div>
      </footer>

      <CompanyDetailDrawer
        company={selectedCompany}
        allCompanies={COMPANIES}
        onClose={() => setSelectedCompany(null)}
        onSelectCompany={(c) => setSelectedCompany(c)}
        onClickTag={(tag) => {
          setFilters((f) => ({
            ...f,
            tags: f.tags.includes(tag) ? f.tags : [...f.tags, tag],
          }));
          setActiveTab('explorer');
        }}
      />
    </div>
  );
}

export default App;
