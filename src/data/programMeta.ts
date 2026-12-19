import type { CohortMeta, DefenseField, ProductCategory } from '../types/company';

export const PROGRAM_KPI = [
  {
    label: '선정 기수',
    value: '1~5기',
    sub: '2022–2026 5개년 완수',
  },
  {
    label: '공고 누계',
    value: '102개사',
    sub: '방사청 공식 공고 합계',
  },
  {
    label: '목표 달성',
    value: '100개사',
    sub: '2026.12.18 수여식 기준',
  },
  {
    label: '기업당 지원',
    value: '최대 50억',
    sub: '5년간 전용 R&D·패키지',
  },
];

export const OFFICIAL_SOURCES = [
  {
    title: '「방산혁신기업 100」 선정 기업 현황(총괄표) — 1~3기',
    meta: '방위사업청 기타 공개정보 · 2024년 10월 기준 (62개사)',
    url: 'https://www.dapa.go.kr/dapa/doc/selectDoc.do?menuSeq=3847&bbsSeq=246&docSeq=20210',
  },
  {
    title: '2025년 제4기 방산혁신기업 100 선정기업 공고문',
    meta: '방위사업청 공고 제2025-147호 (21개사)',
    url: 'https://www.dapa.go.kr/dapa/doc/selectDoc.do?docSeq=58582&menuSeq=3847&bbsSeq=246',
  },
  {
    title: '2026년 제5기 방산혁신기업 선정 결과(수정)',
    meta: '방위사업청 공고 제2026-124호 · 2026-10-06 (19개사)',
    url: 'https://www.dapa.go.kr/dapa/doc/selectDoc.do?menuSeq=3031&bbsSeq=443&docSeq=59259',
  },
];

export const COHORT_TIMELINE: CohortMeta[] = [
  {
    cohort: 1,
    label: '제1기',
    year: 2022,
    announcementDate: '2022-12-20',
    awardDate: '2022-12-20',
    noticeNo: '1차년도 선정',
    count: 18,
    cumulative: 18,
    headline: '국방 5대 신산업 중심의 첫 방산혁신기업 출범',
    description:
      '우주·인공지능·반도체·로봇·드론 5대 국방신산업 분야 14개사와 무기체계 핵심 소재·부품(기타) 4개사를 합쳐 총 18개사를 최초 선정했습니다. 기존 방산 경험이 있는 강소기업과 민간 딥테크 스타트업의 균형 잡힌 포트폴리오로 프로젝트의 첫 단추를 끼웠습니다.',
    trends: [
      '5대 국방 첨단전략산업 + 핵심 소부장 체계 확립',
      'GaN 반도체(웨이비스·RFHIC), 위성 탑재체(제노코·단암시스템즈) 등 국산화 선도',
      '드론 분야 최다 선정(5개사: 광통신·전자·모터·무인기)',
    ],
    highlights: ['ANH스트럭쳐', '제노코', '웨이비스', 'RFHIC', '에스오에스랩', '에스아이에이'],
    fieldBreakdown: { 우주: 3, 인공지능: 3, 반도체: 2, 로봇: 1, 드론: 5, 기타: 4 },
  },
  {
    cohort: 2,
    label: '제2기',
    year: 2023,
    announcementDate: '2023-12',
    awardDate: '2023-12',
    noticeNo: '2차년도 선정',
    count: 17,
    cumulative: 35,
    headline: '자율비행·AI·뉴스페이스 벤처 중심의 생태계 확장',
    description:
      '로켓용 추진제·초소형 위성(루미르), 전투기/영상 AI(코난테크놀로지·다비오·인피닉), 군집·자율비행 드론(니어스랩·파블로항공) 등 민간 혁신 기술 보유 벤처기업이 본격 유입된 기수입니다.',
    trends: [
      '로봇 분야 3개사로 확대(항법·제어·360도 상황인식)',
      '군집드론·자율비행 상용 드론 기술의 국방 접목 가속',
      '전력·시스템 반도체 설계 전문기업 지속 발굴',
    ],
    highlights: ['루미르', '코난테크놀로지', '웨이브피아', '니어스랩', '파블로항공', '컨트로맥스'],
    fieldBreakdown: { 우주: 2, 인공지능: 3, 반도체: 2, 로봇: 3, 드론: 5, 기타: 2 },
  },
  {
    cohort: 3,
    label: '제3기',
    year: 2024,
    announcementDate: '2024-10',
    awardDate: '2024-11',
    noticeNo: '3차년도 선정',
    count: 27,
    cumulative: 62,
    headline: '역대 최대 규모(27개사) 선정 · AI 반도체·합성데이터 급부상',
    description:
      '5년간 가장 많은 27개사를 선정하며 사업 규모가 대폭 확대되었습니다. AI 반도체(퓨리오사에이아이), 합성데이터·시뮬레이션(젠젠에이아이·모라이), AI 지휘결심(펀진·마키나락스), XR·첨단 소부장 등 소프트웨어와 하드웨어 전방위로 저변이 넓어졌습니다.',
    trends: [
      '역대 최다 선정(27개사), 누적 62개사 돌파',
      'AI 분야 5개사·기타 소부장 7개사로 국방 AI 및 핵심 부품 저변 확대',
      '합성데이터·디지털트윈·XR·고에너지 배터리 등 신규 키워드 대거 진입',
    ],
    highlights: ['퓨리오사에이아이', '펀진', '모라이', '젠젠에이아이', '마키나락스', '유비파이'],
    fieldBreakdown: { 우주: 4, 인공지능: 5, 반도체: 3, 로봇: 2, 드론: 6, 기타: 7 },
  },
  {
    cohort: 4,
    label: '제4기',
    year: 2025,
    announcementDate: '2025-12-03',
    awardDate: '2025-12',
    noticeNo: '공고 제2025-147호',
    count: 21,
    cumulative: 83,
    headline: '‘센서’ 분야 신설 및 생성형 AI·LLM·사족보행 로봇 본격화',
    description:
      '기존 ‘기타’ 대신 ‘센서’ 분야(유저스)가 명시되었으며, LLM·VLM 기반 의사결정·정비 지원(텔레픽스·인텔리빅스·써로마인드), 초저전력 AI 반도체(딥엑스), 사족보행 로봇(라이온로보틱스·케이알엠), 대드론·5G 전술통신 등 미래 전장 수요가 제안기술에 뚜렷하게 반영되었습니다.',
    trends: [
      '인공지능(AI) 분야 6개사로 역대 최다 비중 기록(28.6%)',
      '초소형 위성·우주자산 보호(나라스페이스·스페이스맵·스텝랩) 등 뉴스페이스 심화',
      '공고문에 각 기업의 ‘대표 제안기술’ 공식 공개 시작',
    ],
    highlights: ['스텝랩', '나라스페이스테크놀로지', '텔레픽스', '딥엑스', '라이온로보틱스', '센서뷰'],
    fieldBreakdown: { 우주: 4, 인공지능: 6, 반도체: 2, 로봇: 3, 드론: 5, 센서: 1 },
  },
  {
    cohort: 5,
    label: '제5기',
    year: 2026,
    announcementDate: '2026-10-06',
    awardDate: '2026-12-18',
    noticeNo: '공고 제2026-124호(수정)',
    count: 19,
    cumulative: 102,
    headline: '피지컬 AI·휴머노이드·저궤도 광통신 — 100개사 목표 완수',
    description:
      '2026년 10월 공고 후 12월 18일 서울 용산 피스앤파크컨벤션에서 성과 발표 및 수여식을 개최했습니다. 피지컬 AI 휴머노이드(에이로봇·유로보틱스), 내충격 NPU(모빌린트), Zero-Trust AI(크립토랩), 저궤도 위성 레이저 통신(오이솔루션)·3축 광자이로(파이버프로) 등 차세대 첨단 기술이 총망라되었습니다.',
    trends: [
      '공고문 표기 변화: 별도 ‘분야’ 열 없이 ‘기업·제안기술’ 중심으로 발표',
      '피지컬 AI 휴머노이드, 레이다+재머 융합센서, 저궤도 위성 레이저 통신 등장',
      '5년간 공고 누계 102개사 / 방사청 발표 ‘총 100개사 선정 목표 달성’ 완수',
    ],
    highlights: ['에이로봇', '유로보틱스', '모빌린트', '크립토랩', '오이솔루션', '파이버프로'],
  },
  {
    cohort: 6,
    label: '방산혁신기업 200',
    year: 2027,
    announcementDate: '2027년 예정',
    awardDate: '2027년~',
    noticeNo: '확대 추진 계획',
    count: 200,
    cumulative: 200,
    headline: '2027년 「방산혁신기업 200」으로 대폭 확대 추진',
    description:
      '방위사업청은 2026년 12월 18일 수여식에서 100개사 목표 달성에 따른 업계의 높은 수요와 방산 생태계 확장 기반을 반영하여, 2027년부터 본 사업을 「방산혁신기업 200」으로 확대 개편할 계획임을 밝혔습니다. 신규 기업 발굴 확대와 함께 기존 선정 기업의 군 전력화·후속 사업화 연계를 강화합니다.',
    trends: [
      '선정 목표 100개사 → 200개사로 2배 확대',
      '기술개발 성과의 실제 군 시범운용·전력화·수출 연계 고도화',
      '민간 딥테크(피지컬 AI·우주·사이버) 유입 파이프라인 상시화',
    ],
    highlights: ['신규 발굴 확대', '후속 사업화 연계', '글로벌 수출 지원 강화'],
  },
];

export const SUPPORT_PACKAGES = [
  {
    title: '전용 기술개발(R&D)',
    amount: '최대 50억 원',
    period: '최장 5년',
    desc: '기업이 제안한 국방 첨단전략산업 혁신 기술을 실제 무기체계 적용 가능 수준으로 고도화하는 전용 R&D 자금을 집중 지원합니다.',
  },
  {
    title: '군 협조 시험 · 시범운용',
    amount: '전투실험 연계',
    period: '수요 기반',
    desc: '군 협조 시험평가, 전투실험, 우수 상용품 시범사용 및 신속연구개발사업 등과 연계하여 군 전력화 진입 장벽을 낮춥니다.',
  },
  {
    title: '금융 · 투자 · GPU 인프라',
    amount: '펀드·이차보전',
    period: '상시 우대',
    desc: '방산기술혁신펀드 투자 유치 연계, 이차보전 및 보증 우대, AI 기업을 위한 GPU 도입 지원 등 스케일업 자금·인프라를 제공합니다.',
  },
  {
    title: '글로벌 수출 · 컨설팅',
    amount: '풀패키지',
    period: '연계 지원',
    desc: '해외 방산전시회(MSPO·EUROSATORY 등) 참가, 수출 마케팅, 국방 품질/보안 인증 및 IP·경영 전문가 맞춤형 컨설팅을 지원합니다.',
  },
];

export const GOVERNANCE_RULES = [
  {
    article: '선정 절차',
    title: '공모 → 서면·대면 평가 → 종합 심의',
    desc: '국방기술진흥연구소(KRIT) 방위산업혁신팀이 공고 및 평가를 수행하며, 방위사업청의 최종 심의를 거쳐 선정 공고 및 미선정 기업 디브리핑을 진행합니다.',
  },
  {
    article: '운영규정 제17조',
    title: '지정 취소 요건',
    desc: '정당한 사유 없이 1년 이상 사업 실적(지원과제 신청 등)이 없거나, 부정한 방법으로 선정되는 등 규정 위반 사유 발생 시 위원회 심의를 거쳐 지정 취소될 수 있습니다.',
  },
  {
    article: '운영규정 제18조',
    title: '졸업 및 후속 연계',
    desc: '5년간의 지원 기간이 만료되거나 소정의 성과를 달성한 기업은 프로젝트 졸업 절차를 밟으며, 관계 부처(중소벤처기업부 등)의 성장 지원 정책과 연계됩니다.',
  },
];

export const FIELD_COLORS: Record<DefenseField, { bg: string; text: string; border: string; bar: string }> = {
  우주: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', bar: '#4F46E5' },
  인공지능: { bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200', bar: '#0284C7' },
  반도체: { bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200', bar: '#7C3AED' },
  로봇: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', bar: '#059669' },
  드론: { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200', bar: '#D97706' },
  센서: { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200', bar: '#0D9488' },
  기타: { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200', bar: '#64748B' },
};

export const PRODUCT_CATEGORY_ORDER: ProductCategory[] = [
  '위성·우주체계',
  '드론·무인기/안티드론',
  '지상·휴머노이드 로봇',
  '국방 AI·지휘통제(C4ISR)',
  '국방 반도체·RF/광소자',
  '레이더·전자전·센서',
  '항법·통신·데이터링크',
  '보안·신뢰성·시험평가',
  '핵심 소부장·구동/에너지',
];

export const LISTING_STYLES: Record<string, string> = {
  KOSPI: 'bg-blue-50 text-blue-700 border-blue-200',
  KOSDAQ: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  KONEX: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  비상장: 'bg-slate-100 text-slate-600 border-slate-200',
};
