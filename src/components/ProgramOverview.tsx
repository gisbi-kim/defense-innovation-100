import {
  ArrowUpRight,
  Award,
  Cpu,
  ExternalLink,
  FileCheck2,
  Globe2,
  Landmark,
  Layers,
  Scale,
  ShieldAlert,
  Target,
} from 'lucide-react';
import {
  GOVERNANCE_RULES,
  OFFICIAL_SOURCES,
  SUPPORT_PACKAGES,
} from '../data/programMeta';

interface ProgramOverviewProps {
  onGoToExplorer: () => void;
}

const CORE_SECTORS = [
  {
    name: '우주',
    desc: '초소형·저궤도 위성, 위성통신 안테나, 광통신, 발사체·추진체, 진동저감, 우주자산 모니터링',
    color: 'border-indigo-200 bg-indigo-50/60 text-indigo-800',
  },
  {
    name: '인공지능 (AI)',
    desc: '위성·군영상 분석, AI 지휘결심, 합성데이터·M&S, LLM 정비/에이전트, 피지컬 AI',
    color: 'border-sky-200 bg-sky-50/60 text-sky-800',
  },
  {
    name: '반도체',
    desc: 'GaN·전력반도체, AI NPU·내충격 가속기, 적외선·HDR 이미지센서, 광소자·시스템반도체',
    color: 'border-violet-200 bg-violet-50/60 text-violet-800',
  },
  {
    name: '로봇',
    desc: '휴머노이드·사족보행 로봇, 전술 UGV, 항법·구동기·파워트레인, 군집 자율제어',
    color: 'border-emerald-200 bg-emerald-50/60 text-emerald-800',
  },
  {
    name: '드론 · 무인기',
    desc: '군집·자율비행 드론, 안티드론(RF/레이더), FANET·5G 데이터링크, 고출력 배터리',
    color: 'border-amber-200 bg-amber-50/60 text-amber-900',
  },
  {
    name: '센서 · 기타 소부장',
    desc: '레이다+재머 융합센서, 지뢰탐지, 광학·전자광학(EO/IR), 시험평가·보안·첨단소재',
    color: 'border-teal-200 bg-teal-50/60 text-teal-800',
  },
];

export function ProgramOverview({ onGoToExplorer }: ProgramOverviewProps) {
  return (
    <div className="space-y-8">
      {/* Hero explanation */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="grid gap-6 p-6 lg:grid-cols-3 lg:p-8">
          <div className="lg:col-span-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-navy-800/5 px-3 py-1 text-xs font-semibold text-navy-800 ring-1 ring-navy-800/10">
              <Target className="h-3.5 w-3.5" />
              방위사업청 · 국방기술진흥연구소(KRIT) 주관
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              「방산혁신기업 100」 프로젝트란?
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-[15px]">
              미래 국방 첨단전략산업(우주·인공지능·반도체·로봇·드론 + 센서·핵심 소부장) 분야에서
              독보적 기술력과 성장 잠재력을 보유한 <strong>우수 중소·벤처기업을 발굴</strong>하여,
              5년간 전용 기술개발(R&D)부터 군 협조 시험평가·자금·수출까지{' '}
              <strong>풀패키지(Full-Package)로 집중 육성</strong>하는 방위사업청의 대표 국방 혁신 프로그램입니다.
            </p>
            <p className="mt-2.5 text-sm leading-7 text-slate-600 sm:text-[15px]">
              2022년 제1기(18개사)를 시작으로 2026년 제5기(19개사, 12월 18일 수여식)까지
              5개년 계획을 성공적으로 완수했으며, 2027년부터는 이를{' '}
              <strong>「방산혁신기업 200」</strong>으로 2배 확대 추진합니다.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onGoToExplorer}
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-navy-800 cursor-pointer"
              >
                102개사 전수 조회로 이동
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <a
                href="https://www.dapa.go.kr/dapa/doc/selectDoc.do?menuSeq=3031&bbsSeq=443&docSeq=59259"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                방사청 제5기 공고 원문
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-5">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Quick Facts
              </div>
              <dl className="mt-3 space-y-3 text-sm">
                <div className="flex items-start justify-between gap-2 border-b border-slate-200/80 pb-2.5">
                  <dt className="text-slate-500">추진 기간</dt>
                  <dd className="text-right font-semibold text-slate-900">2022 – 2026 (1~5기)</dd>
                </div>
                <div className="flex items-start justify-between gap-2 border-b border-slate-200/80 pb-2.5">
                  <dt className="text-slate-500">선정 규모</dt>
                  <dd className="text-right font-semibold text-slate-900">공고 누계 102개사</dd>
                </div>
                <div className="flex items-start justify-between gap-2 border-b border-slate-200/80 pb-2.5">
                  <dt className="text-slate-500">수행 기관</dt>
                  <dd className="text-right font-semibold text-slate-900">국방기술진흥연구소(KRIT)</dd>
                </div>
                <div className="flex items-start justify-between gap-2 border-b border-slate-200/80 pb-2.5">
                  <dt className="text-slate-500">지원 한도</dt>
                  <dd className="text-right font-semibold text-slate-900">기업당 최대 50억 원</dd>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <dt className="text-slate-500">후속 계획</dt>
                  <dd className="text-right font-semibold text-navy-800">2027년 「방산혁신기업 200」</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Support packages */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <Award className="h-5 w-5 text-navy-800" />
          <h3 className="text-lg font-bold text-slate-900">선정 기업 풀패키지(Full-Package) 지원 혜택</h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SUPPORT_PACKAGES.map((pkg, idx) => {
            const icons = [Cpu, ShieldAlert, Landmark, Globe2];
            const Icon = icons[idx % icons.length];
            return (
              <div
                key={pkg.title}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-navy-800">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {pkg.period}
                  </span>
                </div>
                <div className="mt-4 text-sm font-semibold text-slate-500">{pkg.title}</div>
                <div className="mt-0.5 text-xl font-bold tracking-tight text-navy-900">
                  {pkg.amount}
                </div>
                <p className="mt-2.5 text-xs leading-6 text-slate-600">{pkg.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5+alpha domains */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <Layers className="h-5 w-5 text-navy-800" />
          <h3 className="text-lg font-bold text-slate-900">국방 첨단전략산업 중점 분야 (5대 + 센서·소부장)</h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_SECTORS.map((s) => (
            <div key={s.name} className={`rounded-xl border p-4 ${s.color}`}>
              <div className="text-sm font-bold">{s.name}</div>
              <p className="mt-1.5 text-xs leading-5 opacity-90">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Governance & regulations */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2">
            <Scale className="h-5 w-5 text-navy-800" />
            <h3 className="text-lg font-bold text-slate-900">운영 규정 및 관리 체계</h3>
          </div>
          <div className="space-y-4">
            {GOVERNANCE_RULES.map((rule) => (
              <div key={rule.article} className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-navy-900 px-2 py-0.5 text-[11px] font-semibold text-white">
                    {rule.article}
                  </span>
                  <span className="text-sm font-bold text-slate-900">{rule.title}</span>
                </div>
                <p className="mt-2 text-xs leading-6 text-slate-600">{rule.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Official DAPA sources */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-navy-800" />
            <h3 className="text-lg font-bold text-slate-900">데이터 근거 · 방위사업청 공식 원문</h3>
          </div>
          <p className="mb-4 text-xs leading-6 text-slate-600">
            본 포털의 1~5기 선정 기업 명단 및 4~5기 제안기술 원문은 방위사업청(DAPA) 공식
            공지사항·정보공개 게시물의 첨부 원문(PDF·HWP)을 직접 검증하여 구축했습니다.
          </p>
          <div className="space-y-3">
            {OFFICIAL_SOURCES.map((src) => (
              <a
                key={src.url}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-3.5 transition hover:border-navy-800/40 hover:bg-slate-50"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900 group-hover:text-navy-800">
                    {src.title}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">{src.meta}</div>
                </div>
                <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 group-hover:text-navy-800" />
              </a>
            ))}
          </div>

          <div className="mt-5 rounded-lg border border-sky-200 bg-sky-50/70 p-3.5 text-xs leading-5 text-sky-950">
            <strong>전용 R&D 과제 예산 구조 &amp; 개별 협약액 공개 원칙:</strong> 방산혁신기업 100
            전용 기술개발 과제는 <strong>최장 60개월(5년) 이내, 정부지원금(국비) 최대 50억 원 한도</strong>
            (총사업비의 75% 이내 + 민간부담금 25% 이상, 36개월 초과 시 단계전환)로 협약됩니다.
            방사청·국기연은 102개사의 개별 협약 금액을 일괄 공개하지 않으므로, 본 포털에서는 공시·언론
            보도로 실제 금액이 확인된 기업은 <strong>확인 협약액</strong>을, 미공개 기업은{' '}
            <strong>「최대 50억 한도 (개별액 비공개)」</strong>로 구분 표기합니다.
          </div>
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 text-xs leading-5 text-amber-900">
            <strong>2027년 「방산혁신기업 200」 전망:</strong> 2026년 12월 18일 수여식에서 방위사업청은
            5년간 총 100개사 목표 달성을 발표하며, 2027년부터 사업을 200개사 규모로 확대하고
            기존 기업의 군 전력화 및 글로벌 수출 후속 연계를 강화한다고 밝혔습니다.
          </div>
        </div>
      </section>
    </div>
  );
}
