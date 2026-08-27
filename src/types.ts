export type ExperimentStatus = '계획중' | '진행중' | '완료' | '보류';

export interface PropertyItem {
  id: string;
  name: string; // e.g., "인장강도"
  unit: string; // e.g., "MPa"
  category: string; // e.g., "기계적 물성"
  targetValue?: number; // 목표값
  description?: string;
}

export interface Batch {
  id: string; // e.g., "BAT-2026-001"
  title: string; // 실험명 / 시료명
  researcher: string; // 담당 연구원
  department: string; // 소속 팀 (예: 고분자합성팀)
  startDate: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  status: ExperimentStatus;
  // key-value map of propertyId -> numeric value
  properties: Record<string, number>;
  propertyIds?: string[]; // 이 배치에 선택된 물성치 항목 ID 목록
  memo?: string;
  tags: string[];
}
