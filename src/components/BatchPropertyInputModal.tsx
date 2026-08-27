import React, { useState } from 'react';
import { Batch, PropertyItem } from '../types';
import { Sliders, Check, X, Info } from 'lucide-react';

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
  const [memo, setMemo] = useState(batch.memo || '');

  const handleChange = (propId: string, value: string) => {
    const num = parseFloat(value);
    setPropertyValues(prev => ({
      ...prev,
      [propId]: isNaN(num) ? 0 : num,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...batch,
      properties: propertyValues,
      memo,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-150">
        <div className="bg-[#5c0617] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sliders className="w-5 h-5 text-rose-200" />
            <div>
              <h3 className="font-bold text-lg">실험 Batch 물성치 입력 및 수정</h3>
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

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="bg-rose-50 border border-rose-100 rounded-lg p-3.5 flex items-start space-x-3 text-xs text-rose-900">
            <Info className="w-4 h-4 text-[#5c0617] mt-0.5 shrink-0" />
            <div>
              <span className="font-semibold">안내:</span> 각 물성치 항목별 측정 결과를 입력하세요. 입력된 값은 경향성 그래프 분석 및 대시보드에 즉시 반영됩니다.
            </div>
          </div>

          <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
            {properties.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm">
                등록된 물성치 항목이 없습니다. 먼저 '물성치 항목 설정' 메뉴에서 항목을 추가해주세요.
              </div>
            ) : (
              properties.map((prop) => {
                const val = propertyValues[prop.id] !== undefined ? propertyValues[prop.id] : 0;
                return (
                  <div key={prop.id} className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-gray-900 text-sm">{prop.name}</div>
                      <div className="text-xs text-gray-500">
                        {prop.category} {prop.targetValue !== undefined && `| 목표값: ${prop.targetValue} ${prop.unit}`}
                      </div>
                      {prop.description && (
                        <div className="text-[11px] text-gray-400 mt-0.5">{prop.description}</div>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2 shrink-0">
                      <input
                        type="number"
                        step="any"
                        value={val}
                        onChange={(e) => handleChange(prop.id, e.target.value)}
                        className="w-32 bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-sm font-mono font-bold text-gray-900 text-right focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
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

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-100">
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
              <span>물성치 저장</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
