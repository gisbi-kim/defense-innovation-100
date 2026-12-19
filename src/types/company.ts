export type CohortNumber = 1 | 2 | 3 | 4 | 5;

export type DefenseField =
  | '우주'
  | '인공지능'
  | '반도체'
  | '로봇'
  | '드론'
  | '센서'
  | '기타';

export type OfficialField = DefenseField | '미표기';

export type ProductCategory =
  | '위성·우주체계'
  | '드론·무인기/안티드론'
  | '지상·휴머노이드 로봇'
  | '국방 AI·지휘통제(C4ISR)'
  | '국방 반도체·RF/광소자'
  | '레이더·전자전·센서'
  | '항법·통신·데이터링크'
  | '보안·신뢰성·시험평가'
  | '핵심 소부장·구동/에너지';

export type DomainType =
  | '우주'
  | '공중·드론'
  | '지상·기동'
  | '해양·수중'
  | '전자전·사이버'
  | '지휘통제·정보(ISR)'
  | '군수·시험/인프라';

export type ValueChainType =
  | '완제품·체계'
  | '핵심부품·소부장'
  | '반도체·센서'
  | 'SW·AI 플랫폼'
  | '시험·보안·인프라';

export type ListingStatus = 'KOSPI' | 'KOSDAQ' | 'KONEX' | '비상장';

export type OperatingStatus = '영업중' | '폐업' | '피인수/자회사';

export type FundingRound =
  | 'Seed'
  | 'Pre-A'
  | 'Series A'
  | 'Series B'
  | 'Series C+'
  | 'Pre-IPO'
  | '상장(IPO)'
  | '비공개/자체자금';

export type FoundedEra = '~2000' | '2001~2010' | '2011~2015' | '2016~2020' | '2021~';

export type CompanyScale = '중견기업' | '중소기업' | '스타트업·벤처';

export type RevenueBracket = '~10억' | '10~100억' | '100~500억' | '500억+';

export type EmployeeBracket = '~20명' | '21~50명' | '51~150명' | '151명+';

export interface ArticleLink {
  title: string;
  outlet: string;
  date: string;
  url: string;
}

export interface Company {
  id: string;
  cohort: CohortNumber;
  year: number;
  name: string;
  englishName: string;
  officialField: OfficialField;
  inferredField: DefenseField;
  productCategory: ProductCategory;
  domains: DomainType[];
  valueChain: ValueChainType;
  listingStatus: ListingStatus;
  stockCode: string;
  region: string;
  cityDetail: string;
  proposedTech: string;
  summary: string;
  keyProducts: string[];
  tags: string[];
  website: string;
  articles: ArticleLink[];
  note?: string;
  // Added enrichment fields
  foundedYear: number | null;
  operatingStatus: OperatingStatus;
  operatingNote: string;
  totalFundingKrw: number | null;
  latestRound: FundingRound;
  fundingSummary: string;
  valuationSummary: string;
  projectGrantAmountKrw: number | null;
  projectGrantSummary: string;
  projectGrantConfirmed: boolean;
  // Scale & performance fields
  employeeCount: number | null;
  employeeYear: string;
  revenueKrw: number | null;
  revenueYear: string;
  companyScale: CompanyScale;
}

export interface FilterState {
  search: string;
  cohorts: CohortNumber[];
  fields: DefenseField[];
  productCategories: ProductCategory[];
  domains: DomainType[];
  valueChains: ValueChainType[];
  listings: ListingStatus[];
  regions: string[];
  foundedEras: FoundedEra[];
  operatingStatuses: OperatingStatus[];
  fundingRounds: FundingRound[];
  companyScales: CompanyScale[];
  revenueBrackets: RevenueBracket[];
  employeeBrackets: EmployeeBracket[];
  confirmedGrantOnly: boolean;
  tags: string[];
  tagMode: 'AND' | 'OR';
  hasWebsiteOnly: boolean;
}

export interface CohortMeta {
  cohort: CohortNumber | 6;
  label: string;
  year: number;
  announcementDate: string;
  awardDate: string;
  noticeNo: string;
  count: number;
  cumulative: number;
  headline: string;
  description: string;
  trends: string[];
  highlights: string[];
  fieldBreakdown?: Record<string, number>;
  sourceUrl?: string;
}

export type ActiveTab = 'explorer' | 'map' | 'program' | 'history' | 'analytics';
