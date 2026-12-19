import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  GitCompare,
  Sparkles,
} from 'lucide-react';
import { COHORT_TIMELINE, FIELD_COLORS } from '../data/programMeta';
import type { CohortNumber, DefenseField } from '../types/company';

interface HistoryTimelineProps {
  onFilterCohort: (cohort: CohortNumber) => void;
  onHighlightCompany: (name: string) => void;
}

export function HistoryTimeline({
  onFilterCohort,
  onHighlightCompany,
}: HistoryTimelineProps) {
  const [selected, setSelected] = useState<number>(5);
  const current = COHORT_TIMELINE.find((c) => c.cohort === selected) ?? COHORT_TIMELINE[4];

  return (
    <div className="space-y-6">
      {/* Important data discrepancy & homonym callouts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div className="text-xs leading-6 text-amber-950 sm:text-[13px]">
              <div className="font-bold text-amber-900">
                공고 누계 102개사 vs 공식 발표 “100개사 목표 달성” 차이 해설
              </div>
              <p className="mt-1">
                방위사업청 공식 공고 원문별 선정 수를 단순 합산하면{' '}
                <strong>1기(18) + 2기(17) + 3기(27) + 4기(21) + 5기(19) = 102개사</strong>입니다.
                4기 시점(2025.12) 누적은 83개사로 일치했으나, 5기(2026.12.18) 수여식에서는
                “5년간 총 100개사 선정 목표 달성”으로 발표되었습니다. 중도 변동(지정취소·폐업·졸업·제외 등
                2개사; 예: 2기 <strong>아이디케이</strong>의 2026년 6월 폐업 확인)이 반영된 현행 유지 기준
                집계로 보이며, 공고문에 개별 변동 기업 전체 명단은 별도 공개되지 않아 본 포털은{' '}
                <strong>공식 공고 기준 102개사 전수</strong>를 누락 없이 수록했습니다.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-sky-200 bg-sky-50/80 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <GitCompare className="mt-0.5 h-5 w-5 shrink-0 text-sky-700" />
            <div className="text-xs leading-6 text-sky-950 sm:text-[13px]">
              <div className="font-bold text-sky-900">
                동명 법인 주의: (주)코모텍 vs 코모텍(주)
              </div>
              <p className="mt-1">
                방사청 공식 1~3기 총괄표에서 이름이 비슷한 두 법인이 각각 다른 기수·분야에 선정되어 있습니다.
                중복 선정이 아닌 <strong>서로 다른 별개 법인</strong>입니다:
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onHighlightCompany('(주)코모텍')}
                  className="inline-flex items-center gap-1 rounded-md border border-sky-300 bg-white px-2.5 py-1 text-xs font-semibold text-sky-900 hover:bg-sky-100 cursor-pointer"
                >
                  1기 드론 · (주)코모텍 (KOMOTEK·모터)
                  <ArrowRight className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onHighlightCompany('코모텍(주)')}
                  className="inline-flex items-center gap-1 rounded-md border border-indigo-300 bg-white px-2.5 py-1 text-xs font-semibold text-indigo-900 hover:bg-indigo-100 cursor-pointer"
                >
                  3기 우주 · 코모텍(주) (COMOTECH·RF)
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal interactive timeline */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-bold text-slate-900">기수별 역사 연대기 (2022–2027)</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              각 기수를 클릭하여 당시 선정 특징, 분야 구성, 핵심 트렌드 및 대표 기업을 확인하세요.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-400">
            5기 공고문(제2026-124호)부터 ‘분야’ 열 미표기 → 제안기술 기반 추정 분류 병기
          </span>
        </div>

        {/* Stepper cards */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {COHORT_TIMELINE.map((item) => {
            const isActive = item.cohort === selected;
            const isFuture = item.cohort === 6;
            return (
              <button
                key={item.cohort}
                type="button"
                onClick={() => setSelected(item.cohort)}
                className={`relative flex flex-col rounded-xl border p-3.5 text-left transition cursor-pointer ${
                  isActive
                    ? isFuture
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-md'
                      : 'border-navy-900 bg-navy-900 text-white shadow-md'
                    : isFuture
                      ? 'border-dashed border-indigo-300 bg-indigo-50/40 text-indigo-900 hover:bg-indigo-50'
                      : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`text-[11px] font-semibold ${
                      isActive ? 'text-sky-200' : isFuture ? 'text-indigo-600' : 'text-slate-500'
                    }`}
                  >
                    {item.year}년
                  </span>
                  {isFuture && <Sparkles className="h-3.5 w-3.5 text-amber-300" />}
                </div>
                <div className="mt-1 text-sm font-bold leading-snug">{item.label}</div>
                <div
                  className={`mt-2 text-xs font-medium tabular-nums ${
                    isActive ? 'text-slate-200' : 'text-slate-500'
                  }`}
                >
                  {isFuture ? '목표 200개사' : `${item.count}개사 · 누적 ${item.cumulative}`}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected cohort detail card */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/60 p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-md bg-navy-900 px-2.5 py-1 font-bold text-white">
                  {current.label} ({current.year})
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-600">
                  <Calendar className="h-3.5 w-3.5" />
                  공고: {current.announcementDate}
                </span>
                <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-600">
                  {current.noticeNo}
                </span>
              </div>
              <h3 className="mt-3 text-xl font-bold text-slate-900">{current.headline}</h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">{current.description}</p>

              <ul className="mt-4 space-y-2">
                {current.trends.map((t) => (
                  <li key={t} className="flex items-start gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex shrink-0 flex-col gap-3 lg:w-72">
              {current.fieldBreakdown && (
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="mb-2.5 text-xs font-bold text-slate-700">공식 분야별 선정 수</div>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(current.fieldBreakdown).map(([field, cnt]) => {
                      const fc = FIELD_COLORS[field as DefenseField] ?? FIELD_COLORS['기타'];
                      return (
                        <span
                          key={field}
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-semibold ${fc.bg} ${fc.text} ${fc.border}`}
                        >
                          {field}
                          <span className="tabular-nums opacity-80">{cnt}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="mb-2.5 text-xs font-bold text-slate-700">
                  {current.cohort === 6 ? '핵심 추진 방향' : '대표 기업 (클릭 시 검색)'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {current.highlights.map((h) =>
                    current.cohort === 6 ? (
                      <span
                        key={h}
                        className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700"
                      >
                        {h}
                      </span>
                    ) : (
                      <button
                        key={h}
                        type="button"
                        onClick={() => onHighlightCompany(h)}
                        className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700 transition hover:border-navy-800 hover:bg-navy-900 hover:text-white cursor-pointer"
                      >
                        {h}
                      </button>
                    )
                  )}
                </div>
              </div>

              {current.cohort !== 6 && (
                <button
                  type="button"
                  onClick={() => onFilterCohort(current.cohort as CohortNumber)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800 cursor-pointer"
                >
                  {current.label} {current.count}개사 전체 보기
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Summary comparison table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="text-base font-bold text-slate-900">1~5기 공식 기수별·분야별 선정 현황 표</h3>
        </div>
        <div className="table-scroll overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3 text-left">기수 (연도)</th>
                <th className="px-3 py-3 text-center">우주</th>
                <th className="px-3 py-3 text-center">인공지능</th>
                <th className="px-3 py-3 text-center">반도체</th>
                <th className="px-3 py-3 text-center">로봇</th>
                <th className="px-3 py-3 text-center">드론</th>
                <th className="px-3 py-3 text-center">기타/센서</th>
                <th className="px-4 py-3 text-center">합계</th>
                <th className="px-4 py-3 text-center">누계</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {COHORT_TIMELINE.filter((c) => c.cohort <= 5).map((c) => (
                <tr key={c.cohort} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    <button
                      type="button"
                      onClick={() => onFilterCohort(c.cohort as CohortNumber)}
                      className="text-left hover:text-navy-800 hover:underline cursor-pointer"
                    >
                      {c.label} ({c.year})
                    </button>
                  </td>
                  {c.fieldBreakdown ? (
                    <>
                      <td className="px-3 py-3 text-center tabular-nums">{c.fieldBreakdown['우주'] ?? 0}</td>
                      <td className="px-3 py-3 text-center tabular-nums">{c.fieldBreakdown['인공지능'] ?? 0}</td>
                      <td className="px-3 py-3 text-center tabular-nums">{c.fieldBreakdown['반도체'] ?? 0}</td>
                      <td className="px-3 py-3 text-center tabular-nums">{c.fieldBreakdown['로봇'] ?? 0}</td>
                      <td className="px-3 py-3 text-center tabular-nums">{c.fieldBreakdown['드론'] ?? 0}</td>
                      <td className="px-3 py-3 text-center tabular-nums">
                        {c.fieldBreakdown['센서']
                          ? `${c.fieldBreakdown['센서']} (센서)`
                          : (c.fieldBreakdown['기타'] ?? 0)}
                      </td>
                    </>
                  ) : (
                    <td
                      colSpan={6}
                      className="px-3 py-3 text-center text-xs italic text-slate-500"
                    >
                      공고문(제2026-124호) 별도 ‘분야’ 열 미표기 — 통계·태그 분석 탭에서 제안기술 기반 추정 분포 제공
                    </td>
                  )}
                  <td className="px-4 py-3 text-center font-bold text-navy-900 tabular-nums">
                    {c.count}
                  </td>
                  <td className="px-4 py-3 text-center text-slate-600 tabular-nums">
                    {c.cumulative}
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-100/80 font-bold text-slate-900">
                <td className="px-4 py-3">1~4기 소계 (공식 분야 표기)</td>
                <td className="px-3 py-3 text-center tabular-nums">13</td>
                <td className="px-3 py-3 text-center tabular-nums">17</td>
                <td className="px-3 py-3 text-center tabular-nums">9</td>
                <td className="px-3 py-3 text-center tabular-nums">9</td>
                <td className="px-3 py-3 text-center tabular-nums">21</td>
                <td className="px-3 py-3 text-center tabular-nums">14</td>
                <td className="px-4 py-3 text-center tabular-nums">83</td>
                <td className="px-4 py-3 text-center tabular-nums">83</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
