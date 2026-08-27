import React, { useState } from 'react';
import { Batch, PropertyItem, ExperimentStatus } from '../types';
import { Plus, Search, Filter, Edit3, Trash2, Sliders, Calendar, User, Tag, FileText, CheckCircle2, Clock, AlertCircle, ArrowLeftRight } from 'lucide-react';

interface BatchManagementViewProps {
  batches: Batch[];
  properties: PropertyItem[];
  onAddBatch: (batch: Omit<Batch, 'id'>) => void;
  onUpdateBatch: (batch: Batch) => void;
  onDeleteBatch: (batchId: string) => void;
  onSelectBatchForProperties: (batch: Batch) => void;
  onOpenCompareModal: () => void;
}

export const BatchManagementView: React.FC<BatchManagementViewProps> = ({
  batches,
  properties,
  onAddBatch,
  onUpdateBatch,
  onDeleteBatch,
  onSelectBatchForProperties,
  onOpenCompareModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [departmentFilter, setDepartmentFilter] = useState<string>('ALL');

  // Modal states for creating / editing batch metadata
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    researcher: '',
    department: '소재연구1팀',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    status: '계획중' as ExperimentStatus,
    memo: '',
    tagsStr: '',
  });

  const departments = Array.from(new Set(batches.map(b => b.department)));

  const filteredBatches = batches.filter(batch => {
    const matchesSearch =
      batch.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      batch.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      batch.researcher.toLowerCase().includes(searchTerm.toLowerCase()) ||
      batch.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'ALL' || batch.status === statusFilter;
    const matchesDept = departmentFilter === 'ALL' || batch.department === departmentFilter;

    return matchesSearch && matchesStatus && matchesDept;
  });

  const handleOpenCreateModal = () => {
    setEditingBatch(null);
    setFormData({
      title: '',
      researcher: '',
      department: '소재연구1팀',
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      status: '계획중',
      memo: '',
      tagsStr: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (batch: Batch) => {
    setEditingBatch(batch);
    setFormData({
      title: batch.title,
      researcher: batch.researcher,
      department: batch.department,
      startDate: batch.startDate,
      endDate: batch.endDate || '',
      status: batch.status,
      memo: batch.memo || '',
      tagsStr: batch.tags.join(', '),
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.researcher.trim()) {
      alert('실험명과 담당 연구원은 필수 입력 사항입니다.');
      return;
    }

    const tags = formData.tagsStr
      ? formData.tagsStr.split(',').map(t => t.trim()).filter(Boolean)
      : [];

    if (editingBatch) {
      onUpdateBatch({
        ...editingBatch,
        title: formData.title,
        researcher: formData.researcher,
        department: formData.department,
        startDate: formData.startDate,
        endDate: formData.endDate || undefined,
        status: formData.status,
        memo: formData.memo,
        tags,
      });
    } else {
      // Generate a nice batch ID e.g. BAT-2026-00X
      const nextNum = batches.length + 1;
      const newId = `BAT-2026-${String(nextNum).padStart(3, '0')}`;
      
      const initialPropertiesRecord: Record<string, number> = {};
      properties.forEach(p => {
        initialPropertiesRecord[p.id] = 0;
      });

      onAddBatch({
        id: newId,
        title: formData.title,
        researcher: formData.researcher,
        department: formData.department,
        startDate: formData.startDate,
        endDate: formData.endDate || undefined,
        status: formData.status,
        properties: initialPropertiesRecord,
        memo: formData.memo,
        tags,
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Actions bar */}
      <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">실험 Batch 관리</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            연구실에서 진행하는 실험 배치(Batch)를 등록, 수정하고 각 배치별 물성치를 기록합니다.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={onOpenCompareModal}
            className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2.5 rounded-lg font-semibold text-sm shadow-sm transition flex items-center justify-center space-x-2"
          >
            <ArrowLeftRight className="w-4 h-4 text-[#A51C30]" />
            <span>배치 비교 분석</span>
          </button>
          <button
            onClick={handleOpenCreateModal}
            className="bg-[#5c0617] hover:bg-[#7f1d1d] text-white px-4 py-2.5 rounded-lg font-semibold text-sm shadow transition flex items-center justify-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>신규 Batch 등록</span>
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="실험명, ID, 담당자, 태그 검색..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#5c0617] focus:bg-white transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-medium text-gray-500">상태:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-gray-50 border border-gray-200 rounded-lg text-sm px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
            >
              <option value="ALL">전체 상태</option>
              <option value="계획중">계획중</option>
              <option value="진행중">진행중</option>
              <option value="완료">완료</option>
              <option value="보류">보류</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-medium text-gray-500">소속:</span>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="bg-gray-50 border border-gray-200 rounded-lg text-sm px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
            >
              <option value="ALL">전체 소속</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Batches Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-xs font-semibold uppercase tracking-wider border-b border-gray-200">
                <th className="py-3 px-4">Batch ID / 실험명</th>
                <th className="py-3 px-4">담당자 / 소속</th>
                <th className="py-3 px-4">일정 (시작 ~ 완료)</th>
                <th className="py-3 px-4">상태</th>
                <th className="py-3 px-4">주요 물성치 요약</th>
                <th className="py-3 px-4 text-right">관리 / 물성입력</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredBatches.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400">
                    등록된 실험 Batch가 없거나 검색 결과가 없습니다.
                  </td>
                </tr>
              ) : (
                filteredBatches.map((batch) => {
                  const statusColors = {
                    '완료': 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    '진행중': 'bg-amber-50 text-amber-700 border-amber-200',
                    '계획중': 'bg-blue-50 text-blue-700 border-blue-200',
                    '보류': 'bg-gray-100 text-gray-700 border-gray-200',
                  };

                  return (
                    <tr key={batch.id} className="hover:bg-gray-50/80 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-gray-900">{batch.title}</div>
                        <div className="flex items-center space-x-2 mt-0.5">
                          <span className="text-xs font-mono text-[#5c0617] font-bold bg-rose-50 px-1.5 py-0.5 rounded">
                            {batch.id}
                          </span>
                          {batch.tags.map(tag => (
                            <span key={tag} className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-gray-900 font-medium">{batch.researcher}</div>
                        <div className="text-xs text-gray-500">{batch.department}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-gray-600">
                        <div>{batch.startDate}</div>
                        <div className="text-gray-400">{batch.endDate ? `~ ${batch.endDate}` : '진행중'}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusColors[batch.status]}`}>
                          {batch.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1.5 max-w-xs">
                          {properties.slice(0, 3).map(prop => {
                            const val = batch.properties[prop.id];
                            return (
                              <span key={prop.id} className="text-xs bg-gray-100 px-2 py-0.5 rounded border border-gray-200">
                                <span className="text-gray-500">{prop.name}:</span> <strong className="text-gray-900">{val !== undefined ? val : '-'}</strong> <span className="text-[10px] text-gray-400">{prop.unit}</span>
                              </span>
                            );
                          })}
                          {properties.length > 3 && (
                            <span className="text-[11px] text-gray-400 self-center">+{properties.length - 3}개</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => onSelectBatchForProperties(batch)}
                            className="bg-[#5c0617] hover:bg-[#7f1d1d] text-white text-xs font-medium px-3 py-1.5 rounded transition flex items-center space-x-1 shadow-sm"
                            title="물성치 입력 및 수정"
                          >
                            <Sliders className="w-3.5 h-3.5" />
                            <span>물성치 입력</span>
                          </button>
                          <button
                            onClick={() => handleOpenEditModal(batch)}
                            className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded transition"
                            title="배치 기본정보 수정"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`정말 "${batch.title}" (${batch.id}) 배치를 삭제하시겠습니까?`)) {
                                onDeleteBatch(batch.id);
                              }
                            }}
                            className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded transition"
                            title="배치 삭제"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Batch Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-150">
            <div className="bg-[#5c0617] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-lg">
                {editingBatch ? '실험 Batch 정보 수정' : '신규 실험 Batch 등록'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-rose-200 hover:text-white transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">실험명 / 시료명 *</label>
                <input
                  type="text"
                  required
                  placeholder="예: 고분자 코팅제 C형 최적화"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">담당 연구원 *</label>
                  <input
                    type="text"
                    required
                    placeholder="예: 김민수 책임"
                    value={formData.researcher}
                    onChange={(e) => setFormData({ ...formData, researcher: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">소속 팀</label>
                  <input
                    type="text"
                    placeholder="예: 소재연구1팀"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">시작일</label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">완료일 (예정)</label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">진행 상태</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as ExperimentStatus })}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
                  >
                    <option value="계획중">계획중</option>
                    <option value="진행중">진행중</option>
                    <option value="완료">완료</option>
                    <option value="보류">보류</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">태그 (쉼표로 구분)</label>
                  <input
                    type="text"
                    placeholder="코팅제, A형, 최적화"
                    value={formData.tagsStr}
                    onChange={(e) => setFormData({ ...formData, tagsStr: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">실험 메모 및 특이사항</label>
                <textarea
                  rows={3}
                  placeholder="실험 조건, 특이사항 등을 기록하세요."
                  value={formData.memo}
                  onChange={(e) => setFormData({ ...formData, memo: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#5c0617] hover:bg-[#7f1d1d] text-white rounded-lg text-sm font-semibold shadow transition"
                >
                  {editingBatch ? '수정 완료' : '등록'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
