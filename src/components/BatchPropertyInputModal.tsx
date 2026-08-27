import React, { useState } from 'react';
import { Batch, PropertyItem } from '../types';
import { Sliders, Check, X, Info, CheckSquare, Square } from 'lucide-react';

interface BatchPropertyInputModalProps {
  batch: Batch;
  properties: PropertyItem[];
  onClose: () => void;
  onSave: (updatedBatch: Batch) => void;
}

export const BatchPropertyInputModal: React.FC<BatchPropertyInputModalProps> = ({
  batch,
  properties,
  onClose,
  onSave,
}) => {
  const [propertyValues, setPropertyValues] = useState<Record<string, number>>({
    ...batch.properties,
  });
  
  // If batch.propertyIds is not set, default to all property IDs
  const [selectedPropertyIds, setSelectedPropertyIds] = useState<string[]>(
    batch.propertyIds || properties.map(p => p.id)
  );

  const [memo, setMemo] = useState(batch.memo || '');

  const handleChange = (propId: string, value: string) => {
    const num = parseFloat(value);
    setPropertyValues(prev => ({
      ...prev,
      [propId]: isNaN(num) ? 0 : num,
    }));
  };

  const toggleProperty = (propId: string) => {
    setSelectedPropertyIds(prev =>
      prev.includes(propId)
        ? prev.filter(id => id !== propId)
        : [...prev, propId]
    );
  };

  const handleSelectAll = () => {
    setSelectedPropertyIds(properties.map(p => p.id));
  };

  const handleDeselectAll = () => {
    setSelectedPropertyIds([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...batch,
      properties: propertyValues,
      propertyIds: selectedPropertyIds,
      memo,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-150 flex flex-col max-h-[90vh]">
        <div className="bg-[#5c0617] text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <Sliders className="w-5 h-5 text-rose-200" />
            <div>
              <h3 className="font-bold text-lg">실험 Batch 물성치 항목 선택 및 입력</h3>
              <p className="text-xs text-rose-200">{batch.id} - {batch.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-rose-200 hover:text-white transition"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
          <div className="bg-rose-50 border border-rose-100 rounded-lg p-3.5 flex items-start space-x-3 text-xs text-rose-950">
            <Info className="w-4 h-4 text-[#5c0617] mt-0.5 shrink-0" />
            <div>
              <span className="font-bold">안내:</span> 본 실험 배치에 필요한 물성치 항목만 체크하여 선택하고, 각 항목별 측정값을 입력하세요. 체크된 항목만 분석 및 보고서에 반영됩니다.
            </div>
          </div>

          <div className="flex items-center justify-between border-b pb-2">
            <span className="text-xs font-bold text-gray-700 uppercase">물성 항목 선택 ({selectedPropertyIds.length}/{properties.length})</span>
            <div className="space-x-2 text-xs">
              <button type="button" onClick={handleSelectAll} className="text-[#5c0617] font-semibold hover:underline">전체 선택</button>
              <span className="text-gray-300">|</span>
              <button type="button" onClick={handleDeselectAll} className="text-gray-600 hover:underline">전체 해제</button>
            </div>
          </div>

          <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-1">
            {properties.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm">
                등록된 물성치 항목이 없습니다. 먼저 '물성치 항목 설정' 메뉴에서 항목을 추가해주세요.
              </div>
            ) : (
              properties.map((prop) => {
                const isSelected = selectedPropertyIds.includes(prop.id);
                const val = propertyValues[prop.id] !== undefined ? propertyValues[prop.id] : 0;
                return (
                  <div
                    key={prop.id}
                    className={`border rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                      isSelected ? 'bg-white border-rose-200 shadow-sm' : 'bg-gray-50 border-gray-200 opacity-60'
                    }`}
                  >
                    <div className="flex items-start space-x-3 flex-1">
                      <button
                        type="button"
                        onClick={() => toggleProperty(prop.id)}
                        className="mt-0.5 text-[#5c0617] focus:outline-none"
                      >
                        {isSelected ? <CheckSquare className="w-5 h-5 text-[#5c0617]" /> : <Square className="w-5 h-5 text-gray-400" />}
                      </button>
                      <div>
                        <div className="font-semibold text-gray-900 text-sm flex items-center space-x-2">
                          <span>{prop.name}</span>
                          <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{prop.category}</span>
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">
                          단위: <strong className="text-gray-700">{prop.unit}</strong> {prop.targetValue !== undefined && `| 목표값: ${prop.targetValue} ${prop.unit}`}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0 pl-8 sm:pl-0">
                      <input
                        type="number"
                        step="any"
                        disabled={!isSelected}
                        value={val}
                        onChange={(e) => handleChange(prop.id, e.target.value)}
                        className={`w-32 bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-sm font-mono font-bold text-right focus:outline-none focus:ring-2 focus:ring-[#5c0617] ${
                          !isSelected ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'text-gray-900'
                        }`}
                      />
                      <span className="text-xs font-semibold text-gray-600 w-12 text-left">{prop.unit}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">실험 결과 메모</label>
            <textarea
              rows={2}
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="이번 배치 실험 결과에 대한 종합 소견 또는 특이사항"
              className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-100 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#5c0617] hover:bg-[#7f1d1d] text-white rounded-lg text-sm font-semibold shadow transition flex items-center space-x-1.5"
            >
              <Check className="w-4 h-4" />
              <span>저장하기</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
