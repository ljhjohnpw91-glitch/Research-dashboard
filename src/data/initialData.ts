import { Batch, PropertyItem } from '../types';

export const INITIAL_PROPERTIES: PropertyItem[] = [
  {
    id: 'prop-1',
    name: '인장강도',
    unit: 'MPa',
    category: '기계적 물성',
    targetValue: 45.0,
    description: '재료가 끊어질 때까지 견디는 최대 인장 응력'
  },
  {
    id: 'prop-2',
    name: '연신율',
    unit: '%',
    category: '기계적 물성',
    targetValue: 350.0,
    description: '파단 시 늘어난 길이의 백분율'
  },
  {
    id: 'prop-3',
    name: '점도',
    unit: 'cP',
    category: '화학적 물성',
    targetValue: 1200.0,
    description: '25℃ 기준 Brookfield 점도계 측정값'
  },
  {
    id: 'prop-4',
    name: '순도',
    unit: '%',
    category: '분석 물성',
    targetValue: 99.5,
    description: 'HPLC 분석 기준 주성분 함량'
  },
  {
    id: 'prop-5',
    name: '열분해온도(Td)',
    unit: '℃',
    category: '열적 물성',
    targetValue: 320.0,
    description: 'TGA 5% 무게 감소 온도'
  }
];

export const INITIAL_BATCHES: Batch[] = [
  {
    id: 'BAT-2026-001',
    title: '고분자 코팅제 A형 배합비 최적화',
    researcher: '김민수 책임',
    department: '소재연구1팀',
    startDate: '2026-08-01',
    endDate: '2026-08-05',
    status: '완료',
    properties: {
      'prop-1': 42.5,
      'prop-2': 340,
      'prop-3': 1150,
      'prop-4': 99.2,
      'prop-5': 315
    },
    memo: '기본 촉매 비율 1.2% 적용 시 가장 안정적인 물성 확인됨.',
    tags: ['코팅제', 'A형', '최적화']
  },
  {
    id: 'BAT-2026-002',
    title: '고분자 코팅제 B형 가소제 함량 변경',
    researcher: '김민수 책임',
    department: '소재연구1팀',
    startDate: '2026-08-06',
    endDate: '2026-08-10',
    status: '완료',
    properties: {
      'prop-1': 38.0,
      'prop-2': 390,
      'prop-3': 980,
      'prop-4': 98.9,
      'prop-5': 305
    },
    memo: '가소제 5% 증량 시 연신율 대폭 상승하나 인장강도 저하 발생.',
    tags: ['코팅제', 'B형', '가소제']
  },
  {
    id: 'BAT-2026-003',
    title: '친환경 바이오 레진 수율 개선 실험',
    researcher: '박지은 선임',
    department: '바이오소재팀',
    startDate: '2026-08-11',
    endDate: '2026-08-15',
    status: '완료',
    properties: {
      'prop-1': 46.2,
      'prop-2': 320,
      'prop-3': 1300,
      'prop-4': 99.6,
      'prop-5': 330
    },
    memo: '반응 온도 10℃ 상향 조절로 순도 및 열분해 온도 동반 상승.',
    tags: ['바이오레진', '친환경']
  },
  {
    id: 'BAT-2026-004',
    title: '고내열성 복합소재 필름 파일럿 테스트',
    researcher: '이준호 수석',
    department: '신소재개발팀',
    startDate: '2026-08-16',
    endDate: '2026-08-22',
    status: '진행중',
    properties: {
      'prop-1': 50.1,
      'prop-2': 290,
      'prop-3': 1450,
      'prop-4': 99.8,
      'prop-5': 350
    },
    memo: '파일럿 설비 초회 가동 중. 점도가 다소 높게 측정되어 희석제 추가 검토 필요.',
    tags: ['고내열', '필름', '파일럿']
  },
  {
    id: 'BAT-2026-005',
    title: '차세대 배터리 실리콘 음극재 코팅',
    researcher: '최수진 연구원',
    department: '에너지소재팀',
    startDate: '2026-08-23',
    status: '계획중',
    properties: {
      'prop-1': 0,
      'prop-2': 0,
      'prop-3': 1100,
      'prop-4': 99.1,
      'prop-5': 0
    },
    memo: '다음 주 본격 합성 실험 착수 예정.',
    tags: ['배터리', '음극재']
  }
];
