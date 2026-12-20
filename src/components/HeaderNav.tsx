import { BarChart3, BookOpen, History, Home, MapPin, Search, ShieldCheck } from 'lucide-react';
import type { ActiveTab } from '../types/company';
import { PROGRAM_KPI } from '../data/programMeta';

interface HeaderNavProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  onGoHome: () => void;
  filteredCount: number;
  totalCount: number;
}

const TABS: { id: ActiveTab; label: string; icon: typeof Search }[] = [
  { id: 'explorer', label: '전수 조회', icon: Search },
  { id: 'map', label: '지역 지도', icon: MapPin },
  { id: 'program', label: '사업 개요', icon: BookOpen },
  { id: 'history', label: '기수별 역사', icon: History },
  { id: 'analytics', label: '통계·태그 분석', icon: BarChart3 },
];

export function HeaderNav({
  activeTab,
  onChangeTab,
  onGoHome,
  filteredCount,
  totalCount,
}: HeaderNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      {/* Top navy briefing bar */}
      <div className="bg-navy-900 text-white">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <button
            type="button"
            onClick={onGoHome}
            title="홈으로 이동 (필터·정렬 초기화)"
            aria-label="방산혁신기업 100 총합 조회 포털 홈으로 이동"
            className="group flex items-start gap-3 text-left transition sm:items-center cursor-pointer focus:outline-none"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-800 ring-1 ring-white/15 transition group-hover:bg-sky-500/20 group-hover:ring-sky-400/40">
              <ShieldCheck className="h-5 w-5 text-sky-300" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-sky-200 ring-1 ring-sky-400/30">
                  DAPA ARCHIVE
                </span>
                <h1 className="text-base font-bold tracking-tight transition group-hover:text-sky-200 sm:text-lg">
                  방산혁신기업 100 총합 조회 포털
                </h1>
              </div>
              <p className="mt-0.5 text-xs text-slate-300">
                방위사업청 1~5기(2022–2026) 공식 공고 원문 기반 전수조사 · 제품군/도메인/멀티 태그 · 공식 사이트·주요 기사 Outlink
              </p>
            </div>
          </button>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:gap-3">
            {PROGRAM_KPI.map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-lg bg-white/5 px-3 py-1.5 ring-1 ring-white/10"
              >
                <div className="text-[10px] font-medium text-slate-400">{kpi.label}</div>
                <div className="text-sm font-bold text-white">{kpi.value}</div>
                <div className="hidden text-[10px] text-slate-400 sm:block">{kpi.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onGoHome}
            title="홈으로 이동 (필터·정렬 초기화)"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-navy-900 transition hover:border-navy-800 hover:bg-navy-900 hover:text-white cursor-pointer"
          >
            <Home className="h-3.5 w-3.5" />
            <span>홈</span>
          </button>
          <span className="h-4 w-px shrink-0 bg-slate-200" aria-hidden="true" />
          <nav className="flex items-center gap-1 overflow-x-auto py-1" aria-label="주요 메뉴">
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeTab(id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'border-navy-800 text-navy-900'
                      : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden shrink-0 items-center gap-2 text-xs text-slate-500 md:flex">
          <span>
            조회 결과{' '}
            <strong className="font-bold text-navy-900 tabular-nums">{filteredCount}</strong> /{' '}
            <span className="tabular-nums">{totalCount}</span>개사
          </span>
          <span className="h-3 w-px bg-slate-200" />
          <span className="text-slate-400">기준일 2026.12.19</span>
        </div>
      </div>
    </header>
  );
}
