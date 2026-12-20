import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ExternalLink,
  Globe,
  MapPin,
} from 'lucide-react';
import type { CohortNumber, Company, DefenseField } from '../types/company';
import { FIELD_COLORS, LISTING_STYLES } from '../data/programMeta';

interface KoreaRegionMapProps {
  companies: Company[];
  onSelectCompany: (company: Company) => void;
  onFilterByRegion: (region: string) => void;
}

interface RegionShape {
  key: string;
  label: string;
  type: 'province' | 'metro';
  path?: string;
  cx: number;
  cy: number;
  labelX: number;
  labelY: number;
  leaderFrom?: [number, number];
}

// Projected geographic coordinates of South Korea (viewBox 0 0 420 520)
const PROVINCES: RegionShape[] = [
  {
    key: '경기',
    label: '경기',
    type: 'province',
    path: 'M 118 82 L 152 62 L 194 74 L 204 114 L 196 154 L 176 172 L 132 174 L 116 146 L 108 112 Z',
    cx: 162,
    cy: 146,
    labelX: 168,
    labelY: 152,
  },
  {
    key: '강원',
    label: '강원',
    type: 'province',
    path: 'M 194 74 L 222 44 L 260 40 L 294 76 L 326 124 L 336 164 L 284 166 L 238 158 L 196 154 L 204 114 Z',
    cx: 266,
    cy: 112,
    labelX: 266,
    labelY: 112,
  },
  {
    key: '충북',
    label: '충북',
    type: 'province',
    path: 'M 176 172 L 196 154 L 238 158 L 266 166 L 252 204 L 226 232 L 194 234 L 182 208 Z',
    cx: 218,
    cy: 192,
    labelX: 218,
    labelY: 192,
  },
  {
    key: '충남',
    label: '충남',
    type: 'province',
    path: 'M 102 184 L 132 174 L 176 172 L 182 208 L 194 234 L 164 248 L 122 246 L 98 220 Z',
    cx: 132,
    cy: 214,
    labelX: 128,
    labelY: 216,
  },
  {
    key: '경북',
    label: '경북',
    type: 'province',
    path: 'M 266 166 L 336 164 L 354 202 L 358 258 L 324 276 L 278 274 L 244 256 L 226 232 L 252 204 Z',
    cx: 304,
    cy: 214,
    labelX: 306,
    labelY: 214,
  },
  {
    key: '전북',
    label: '전북',
    type: 'province',
    path: 'M 122 246 L 164 248 L 194 234 L 226 232 L 234 268 L 210 296 L 154 300 L 116 286 Z',
    cx: 172,
    cy: 270,
    labelX: 172,
    labelY: 272,
  },
  {
    key: '경남',
    label: '경남',
    type: 'province',
    path: 'M 234 268 L 244 256 L 278 274 L 324 276 L 338 308 L 316 346 L 266 364 L 224 352 L 210 296 Z',
    cx: 266,
    cy: 320,
    labelX: 262,
    labelY: 324,
  },
  {
    key: '전남',
    label: '전남',
    type: 'province',
    path: 'M 116 286 L 154 300 L 210 296 L 224 352 L 194 388 L 144 404 L 96 382 L 94 334 Z',
    cx: 156,
    cy: 364,
    labelX: 162,
    labelY: 368,
  },
  {
    key: '제주',
    label: '제주',
    type: 'province',
    path: 'M 94 468 Q 124 452 158 464 Q 162 482 132 490 Q 98 488 94 468 Z',
    cx: 126,
    cy: 474,
    labelX: 126,
    labelY: 474,
  },
];

// Metropolitan / Special cities overlaid with clear interactive pins
const METROS: RegionShape[] = [
  {
    key: '서울',
    label: '서울',
    type: 'metro',
    cx: 152,
    cy: 112,
    labelX: 152,
    labelY: 112,
  },
  {
    key: '인천',
    label: '인천',
    type: 'metro',
    cx: 114,
    cy: 118,
    labelX: 66,
    labelY: 114,
    leaderFrom: [114, 118],
  },
  {
    key: '세종',
    label: '세종',
    type: 'metro',
    cx: 173,
    cy: 204,
    labelX: 173,
    labelY: 204,
  },
  {
    key: '대전',
    label: '대전',
    type: 'metro',
    cx: 184,
    cy: 224,
    labelX: 184,
    labelY: 224,
  },
  {
    key: '광주',
    label: '광주',
    type: 'metro',
    cx: 136,
    cy: 326,
    labelX: 136,
    labelY: 326,
  },
  {
    key: '대구',
    label: '대구',
    type: 'metro',
    cx: 292,
    cy: 262,
    labelX: 292,
    labelY: 262,
  },
  {
    key: '울산',
    label: '울산',
    type: 'metro',
    cx: 348,
    cy: 290,
    labelX: 374,
    labelY: 282,
    leaderFrom: [348, 290],
  },
  {
    key: '부산',
    label: '부산',
    type: 'metro',
    cx: 332,
    cy: 326,
    labelX: 364,
    labelY: 338,
    leaderFrom: [332, 326],
  },
];

const ALL_COHORTS: CohortNumber[] = [1, 2, 3, 4, 5];
const ALL_FIELDS: DefenseField[] = ['우주', '인공지능', '반도체', '로봇', '드론', '센서', '기타'];

function fillColor(count: number, selected: boolean) {
  if (selected) return '#0F172A';
  if (count === 0) return '#F1F5F9';
  if (count <= 2) return '#DBEAFE';
  if (count <= 5) return '#7DD3FC';
  if (count <= 15) return '#0284C7';
  return '#1B365D';
}

function textOnFill(count: number, selected: boolean) {
  if (selected || count > 5) return '#FFFFFF';
  if (count === 0) return '#94A3B8';
  return '#0F172A';
}

function getHostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function KoreaRegionMap({
  companies,
  onSelectCompany,
  onFilterByRegion,
}: KoreaRegionMapProps) {
  const [selectedRegion, setSelectedRegion] = useState<string>('대전');
  const [cohortFilter, setCohortFilter] = useState<CohortNumber | 'ALL'>('ALL');
  const [fieldFilter, setFieldFilter] = useState<DefenseField | 'ALL'>('ALL');

  const scopedCompanies = useMemo(() => {
    return companies.filter((c) => {
      if (cohortFilter !== 'ALL' && c.cohort !== cohortFilter) return false;
      if (fieldFilter !== 'ALL' && c.inferredField !== fieldFilter) return false;
      return true;
    });
  }, [companies, cohortFilter, fieldFilter]);

  const byRegion = useMemo(() => {
    const m = new Map<string, Company[]>();
    for (const c of scopedCompanies) {
      const arr = m.get(c.region) ?? [];
      arr.push(c);
      m.set(c.region, arr);
    }
    return m;
  }, [scopedCompanies]);

  const rankedRegions = useMemo(() => {
    return [...byRegion.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [byRegion]);

  const activeList = useMemo(() => {
    const arr = byRegion.get(selectedRegion) ?? [];
    return [...arr].sort((a, b) => b.cohort - a.cohort || a.name.localeCompare(b.name, 'ko'));
  }, [byRegion, selectedRegion]);

  const activeFieldBreakdown = useMemo(() => {
    const m = new Map<DefenseField, number>();
    for (const c of activeList) m.set(c.inferredField, (m.get(c.inferredField) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [activeList]);

  return (
    <div className="space-y-5">
      {/* Map Filter Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-navy-800" />
              <h2 className="text-lg font-bold text-slate-900">
                대한민국 방산혁신기업 100 지역 분포 지도
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              지도에서 광역지자체를 클릭하면 해당 지역에 소재한 기업 목록과 분야 구성을 한눈에 확인할 수 있습니다. (현재 범위:{' '}
              <strong className="font-bold text-navy-900 tabular-nums">
                {scopedCompanies.length}
              </strong>
              개사 · {rankedRegions.length}개 권역)
            </p>
          </div>

          {/* Quick cohort + field filters */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCohortFilter('ALL')}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                cohortFilter === 'ALL'
                  ? 'border-navy-900 bg-navy-900 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
              }`}
            >
              전체 기수
            </button>
            {ALL_COHORTS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCohortFilter(cohortFilter === c ? 'ALL' : c)}
                className={`rounded-lg border px-2 py-1 text-xs font-semibold transition cursor-pointer ${
                  cohortFilter === c
                    ? 'border-navy-900 bg-navy-900 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                }`}
              >
                {c}기
              </button>
            ))}
            <span className="mx-1 h-4 w-px bg-slate-200" />
            <select
              aria-label="지도 분야 필터"
              value={fieldFilter}
              onChange={(e) => setFieldFilter(e.target.value as DefenseField | 'ALL')}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">전체 분야</option>
              {ALL_FIELDS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Main 2-column Map + Region Inspector */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Interactive SVG Map */}
        <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-slate-800">권역별 밀집도 (본사 소재지 기준)</span>
            <div className="flex items-center gap-2 text-[10px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs border border-slate-300 bg-[#F1F5F9]" /> 0
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#DBEAFE]" /> 1~2
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#7DD3FC]" /> 3~5
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#0284C7]" /> 6~15
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#1B365D]" /> 16+
              </span>
            </div>
          </div>

          <div className="relative flex flex-1 items-center justify-center rounded-xl border border-slate-100 bg-slate-50/70 p-2">
            <svg
              viewBox="0 0 420 520"
              className="h-auto max-h-[540px] w-full max-w-[440px] select-none"
              role="img"
              aria-label="대한민국 방산혁신기업 100 지역 분포 지도"
            >
              {/* Subtle sea grid decoration */}
              <defs>
                <pattern id="seaGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="0.8" fill="#cbd5e1" opacity="0.45" />
                </pattern>
              </defs>
              <rect x="0" y="0" width="420" height="520" fill="url(#seaGrid)" rx="12" />

              {/* Sea labels */}
              <text x="44" y="290" fontSize="10" fill="#94a3b8" fontWeight="600" letterSpacing="2">
                서해
              </text>
              <text x="366" y="140" fontSize="10" fill="#94a3b8" fontWeight="600" letterSpacing="2">
                동해
              </text>
              <text x="242" y="438" fontSize="10" fill="#94a3b8" fontWeight="600" letterSpacing="2">
                남해
              </text>

              {/* Province polygons */}
              {PROVINCES.map((prov) => {
                const count = byRegion.get(prov.key)?.length ?? 0;
                const isSelected = selectedRegion === prov.key;
                return (
                  <g
                    key={prov.key}
                    onClick={() => setSelectedRegion(prov.key)}
                    className="cursor-pointer transition-opacity hover:opacity-90"
                  >
                    <path
                      d={prov.path}
                      fill={fillColor(count, isSelected)}
                      stroke={isSelected ? '#38BDF8' : '#FFFFFF'}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                      strokeLinejoin="round"
                    />
                    <text
                      x={prov.labelX}
                      y={prov.labelY}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill={textOnFill(count, isSelected)}
                    >
                      {prov.label}
                    </text>
                    {count > 0 && (
                      <text
                        x={prov.labelX}
                        y={prov.labelY + 13}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="800"
                        fill={isSelected ? '#7DD3FC' : count > 5 ? '#E0F2FE' : '#1E3A5F'}
                      >
                        {count}개사
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Metro city callout pins */}
              {METROS.map((m) => {
                const count = byRegion.get(m.key)?.length ?? 0;
                const isSelected = selectedRegion === m.key;
                const r = count >= 20 ? 18 : count >= 4 ? 14 : count > 0 ? 12 : 8;
                const badgeFill = isSelected
                  ? '#0F172A'
                  : count >= 20
                    ? '#D97706'
                    : count > 0
                      ? '#0369A1'
                      : '#CBD5E1';
                return (
                  <g
                    key={m.key}
                    onClick={() => setSelectedRegion(m.key)}
                    className="cursor-pointer"
                  >
                    {m.leaderFrom && (
                      <line
                        x1={m.leaderFrom[0]}
                        y1={m.leaderFrom[1]}
                        x2={m.labelX}
                        y2={m.labelY}
                        stroke={isSelected ? '#0F172A' : '#64748B'}
                        strokeWidth="1.2"
                        strokeDasharray="2 2"
                      />
                    )}
                    {m.leaderFrom && (
                      <circle
                        cx={m.leaderFrom[0]}
                        cy={m.leaderFrom[1]}
                        r="3"
                        fill={badgeFill}
                        stroke="#FFFFFF"
                        strokeWidth="1"
                      />
                    )}
                    <circle
                      cx={m.labelX}
                      cy={m.labelY}
                      r={r}
                      fill={badgeFill}
                      stroke={isSelected ? '#38BDF8' : '#FFFFFF'}
                      strokeWidth={isSelected ? 2.5 : 1.8}
                    />
                    <text
                      x={m.labelX}
                      y={count > 0 ? m.labelY - 1 : m.labelY + 3}
                      textAnchor="middle"
                      fontSize={count >= 20 ? '10' : '9'}
                      fontWeight="700"
                      fill="#FFFFFF"
                    >
                      {m.label}
                    </text>
                    {count > 0 && (
                      <text
                        x={m.labelX}
                        y={m.labelY + 10}
                        textAnchor="middle"
                        fontSize={count >= 20 ? '10' : '9'}
                        fontWeight="800"
                        fill={isSelected ? '#7DD3FC' : '#FEF3C7'}
                      >
                        {count}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Quick region chips under map */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {rankedRegions.map(([reg, list]) => {
              const active = selectedRegion === reg;
              return (
                <button
                  key={reg}
                  type="button"
                  onClick={() => setSelectedRegion(reg)}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'border-navy-900 bg-navy-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 hover:bg-white'
                  }`}
                >
                  <span>{reg}</span>
                  <span
                    className={`rounded-full px-1.5 text-[10px] font-bold tabular-nums ${
                      active ? 'bg-white/20 text-sky-200' : 'bg-slate-200/80 text-slate-600'
                    }`}
                  >
                    {list.length}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Selected Region Inspector */}
        <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-navy-900 px-2.5 py-1 text-xs font-bold text-white">
                  {selectedRegion}
                </span>
                <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                  {activeList.length}개사
                </span>
                <span className="text-xs text-slate-500">
                  (전체의{' '}
                  {scopedCompanies.length > 0
                    ? Math.round((activeList.length / scopedCompanies.length) * 100)
                    : 0}
                  %)
                </span>
              </div>
              {activeFieldBreakdown.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {activeFieldBreakdown.map(([field, cnt]) => {
                    const fc = FIELD_COLORS[field] ?? FIELD_COLORS['기타'];
                    return (
                      <span
                        key={field}
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${fc.bg} ${fc.text} ${fc.border}`}
                      >
                        {field} <span className="tabular-nums">{cnt}</span>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            {activeList.length > 0 && (
              <button
                type="button"
                onClick={() => onFilterByRegion(selectedRegion)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-navy-800 cursor-pointer"
              >
                전수 조회에서 보기
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {activeList.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-16 text-center text-xs text-slate-400">
              <MapPin className="mb-2 h-8 w-8 text-slate-200" />
              <div className="font-semibold text-slate-600">
                현재 조건에서 {selectedRegion} 소재 선정 기업이 없습니다.
              </div>
              <p className="mt-1">지도에서 서울·경기·대전·경남·인천 등 다른 지역을 선택해 보세요.</p>
            </div>
          ) : (
            <div className="mt-4 max-h-[520px] space-y-2 overflow-y-auto pr-1">
              {activeList.map((c) => {
                const fc = FIELD_COLORS[c.inferredField] ?? FIELD_COLORS['기타'];
                const ls = LISTING_STYLES[c.listingStatus] ?? LISTING_STYLES['비상장'];
                const isClosed = c.operatingStatus === '폐업';
                return (
                  <div
                    key={c.id}
                    onClick={() => onSelectCompany(c)}
                    className={`group flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-3 transition hover:border-navy-800/40 hover:bg-sky-50/40 ${
                      isClosed ? 'border-rose-200 bg-rose-50/30' : 'border-slate-200/80 bg-slate-50/50'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-800">
                          {c.cohort}기
                        </span>
                        <span className="text-sm font-bold text-slate-900 group-hover:text-navy-800">
                          {c.name}
                        </span>
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${fc.bg} ${fc.text} ${fc.border}`}
                        >
                          {c.inferredField}
                        </span>
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${ls}`}
                        >
                          {c.listingStatus}
                        </span>
                        {isClosed && (
                          <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
                            폐업
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                        <span>{c.cityDetail || c.region}</span>
                        <span>· {c.productCategory}</span>
                        {c.foundedYear && <span>· 설립 {c.foundedYear}년</span>}
                      </div>
                      <p className="mt-1 line-clamp-1 text-[11px] text-slate-600">
                        {c.proposedTech || c.summary}
                      </p>
                    </div>

                    <div
                      className="flex shrink-0 flex-col items-end gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {c.website ? (
                        <a
                          href={c.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold text-navy-800 hover:bg-navy-900 hover:text-white"
                        >
                          <Globe className="h-2.5 w-2.5" />
                          <span>{getHostname(c.website)}</span>
                          <ExternalLink className="h-2.5 w-2.5 opacity-70" />
                        </a>
                      ) : null}
                      {c.totalFundingKrw !== null && (
                        <span className="text-[10px] font-bold text-slate-600 tabular-nums">
                          누적 {c.totalFundingKrw.toLocaleString()}억
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
