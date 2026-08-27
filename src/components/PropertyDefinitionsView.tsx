import React, { useState } from 'react';
import { PropertyItem } from '../types';
import { Plus, Database, Edit3, Trash2, Tag, Info } from 'lucide-react';

interface PropertyDefinitionsViewProps {
  properties: PropertyItem[];
  onAddProperty: (prop: Omit<PropertyItem, 'id'>) => void;
  onUpdateProperty: (prop: PropertyItem) => void;
  onDeleteProperty: (propId: string) => void;
}

export const PropertyDefinitionsView: React.FC<PropertyDefinitionsViewProps> = ({
  properties,
  onAddProperty,
  onUpdateProperty,
  onDeleteProperty,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProp, setEditingProp] = useState<PropertyItem | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    unit: '',
    category: '기계적 물성',
    targetValue: '',
    description: '',
  });

  const categories = ['기계적 물성', '화학적 물성', '분석 물성', '열적 물성', '기타 물성'];

  const handleOpenCreate = () => {
    setEditingProp(null);
    setFormData({
      name: '',
      unit: '',
      category: '기계적 물성',
      targetValue: '',
      description: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (prop: PropertyItem) => {
    setEditingProp(prop);
    setFormData({
      name: prop.name,
      unit: prop.unit,
      category: prop.category,
      targetValue: prop.targetValue !== undefined ? String(prop.targetValue) : '',
      description: prop.description || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.unit.trim()) {
      alert('물성치 항목명과 단위는 필수 입력 사항입니다.');
      return;
    }

    const targetVal = formData.targetValue.trim() !== '' ? parseFloat(formData.targetValue) : undefined;

    if (editingProp) {
      onUpdateProperty({
        ...editingProp,
        name: formData.name,
        unit: formData.unit,
        category: formData.category,
        targetValue: targetVal,
        description: formData.description,
      });
    } else {
      const nextNum = properties.length + 1;
      const newId = `prop-${Date.now()}`;
      onAddProperty({
        name: formData.name,
        unit: formData.unit,
        category: formData.category,
        targetValue: targetVal,
        description: formData.description,
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">물성치 항목 설정</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            연구팀에서 공통으로 측정하고 관리할 물성치 항목(예: 인장강도, 점도, 순도 등)을 정의합니다.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="bg-[#5c0617] hover:bg-[#7f1d1d] text-white px-4 py-2.5 rounded-lg font-semibold text-sm shadow transition flex items-center justify-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>신규 물성치 항목 등록</span>
        </button>
      </div>

      {/* Property Cards / Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {properties.map((prop) => (
          <div key={prop.id} className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow transition p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className="text-xs bg-rose-50 text-[#5c0617] font-semibold px-2.5 py-0.5 rounded border border-rose-100">
                    {prop.category}
                  </span>
                  <h3 className="font-bold text-gray-900 text-lg mt-2">{prop.name}</h3>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold bg-gray-100 text-gray-800 px-2 py-1 rounded border border-gray-200">
                    {prop.unit}
                  </span>
                </div>
              </div>

              {prop.description && (
                <p className="text-xs text-gray-600 mb-4">{prop.description}</p>
              )}

              {prop.targetValue !== undefined && (
                <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded border border-gray-100 mb-4 flex items-center justify-between">
                  <span>기준 목표값:</span>
                  <strong className="text-gray-900 font-mono">{prop.targetValue} {prop.unit}</strong>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-gray-100">
              <button
                onClick={() => handleOpenEdit(prop)}
                className="px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded transition flex items-center space-x-1"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>수정</span>
              </button>
              <button
                onClick={() => {
                  if (confirm(`"${prop.name}" 물성치 항목을 삭제하시겠습니까?`)) {
                    onDeleteProperty(prop.id);
                  }
                }}
                className="px-3 py-1.5 text-xs bg-rose-50 hover:bg-rose-100 text-rose-700 font-medium rounded transition flex items-center space-x-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>삭제</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal for Create / Edit Property */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-150">
            <div className="bg-[#5c0617] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-lg">
                {editingProp ? '물성치 항목 수정' : '신규 물성치 항목 등록'}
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
                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">물성치 항목명 *</label>
                <input
                  type="text"
                  required
                  placeholder="예: 인장강도, 점도, 순도"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">단위 (Unit) *</label>
                  <input
                    type="text"
                    required
                    placeholder="예: MPa, cP, %"
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">카테고리</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">기준 목표값 (선택)</label>
                <input
                  type="number"
                  step="any"
                  placeholder="예: 45.0"
                  value={formData.targetValue}
                  onChange={(e) => setFormData({ ...formData, targetValue: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">항목 설명</label>
                <textarea
                  rows={3}
                  placeholder="측정 기준 및 방법 설명"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
                  {editingProp ? '수정 완료' : '등록'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
