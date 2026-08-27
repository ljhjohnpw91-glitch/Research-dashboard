import React, { useState } from 'react';
import { Batch, PropertyItem } from '../types';
import { ArrowLeftRight, X, TrendingUp, TrendingDown, Minus, CheckCircle2, User, Calendar, Tag } from 'lucide-react';

interface BatchCompareModalProps {
  batches: Batch[];
  properties: PropertyItem[];
  onClose: () => void;
}

export const BatchCompareModal: React.FC<BatchCompareModalProps> = ({
  batches,
  properties,
  onClose,
}) => {
  const [batchAId, setBatchAId] = useState<string>(batches[0]?.id || '');
  const [batchBId, setBatchBId] = useState<string>(batches[1]?.id || batches[0]?.id || '');

  const batchA = batches.find(b => b.id === batchAId);
  const batchB = batches.find(b => b.id === batchBId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl overflow-hidden animate-in fade-in zoom-in duration-150 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-[#7B1524] text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <ArrowLeftRight className="w-5 h-5 text-rose-200" />
            <div>
              <h3 className="font-bold text-lg">실험 Batch 간 물성치 비교 및 Delta 분석</h3>
              <p className="text-xs text-rose-200">두 개의 실험 배치를 선택하여 물성치 차이(Delta)를 비교하세요.</p>
            </div>
          </div>
          <button onClick={onClose} className="text-rose-200 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selection Bar */}
        <div className="bg-gray-50 p-4 border-b border-gray-200 grid grid-cols-1 md:grid-cols-2 gap-4 shrink-0">
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">기준 배치 (Batch A)</label>
            <select
              value={batchAId}
              onChange={(e) => setBatchAId(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#A51C30]"
            >
              {batches.map(b => (
                <option key={b.id} value={b.id}>
                  [{b.id}] {b.title} ({b.researcher})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">비교 배치 (Batch B)</label>
            <select
              value={batchBId}
              onChange={(e) => setBatchBId(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#A51C30]"
            >
              {batches.map(b => (
                <option key={b.id} value={b.id}>
                  [{b.id}] {b.title} ({b.researcher})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {!batchA || !batchB ? (
            <div className="text-center py-12 text-gray-400">비교할 배치를 2개 이상 선택해주세요.</div>
          ) : (
            <>
              {/* Metadata Comparison Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Batch A Info */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#A51C30] font-mono">{batchA.id}</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold">{batchA.status}</span>
                  </div>
                  <h4 className="font-bold text-gray-900 text-base">{batchA.title}</h4>
                  <div className="text-xs text-gray-600 space-y-1 pt-1 border-t border-gray-200">
                    <div className="flex items-center space-x-1">
                      <User className="w-3.5 h-3.5 text-gray-400" />
                      <span>담당: {batchA.researcher} ({batchA.department})</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      <span>일정: {batchA.startDate} ~ {batchA.endDate || '진행중'}</span>
                    </div>
                  </div>
                  {batchA.memo && (
                    <p className="text-xs text-gray-500 bg-white p-2 rounded border border-gray-200 mt-2">
                      <strong>메모:</strong> {batchA.memo}
                    </p>
                  )}
                </div>

                {/* Batch B Info */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-blue-600 font-mono">{batchB.id}</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold">{batchB.status}</span>
                  </div>
                  <h4 className="font-bold text-gray-900 text-base">{batchB.title}</h4>
                  <div className="text-xs text-gray-600 space-y-1 pt-1 border-t border-gray-200">
                    <div className="flex items-center space-x-1">
                      <User className="w-3.5 h-3.5 text-gray-400" />
                      <span>담당: {batchB.researcher} ({batchB.department})</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      <span>일정: {batchB.startDate} ~ {batchB.endDate || '진행중'}</span>
                    </div>
                  </div>
                  {batchB.memo && (
                    <p className="text-xs text-gray-500 bg-white p-2 rounded border border-gray-200 mt-2">
                      <strong>메모:</strong> {batchB.memo}
                    </p>
                  )}
                </div>
              </div>

              {/* Property Side-by-Side Delta Table */}
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-gray-100 px-4 py-3 border-b border-gray-200">
                  <h5 className="font-bold text-xs text-gray-700 uppercase tracking-wider">물성치 상세 비교 및 Delta 분석</h5>
                </div>
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-gray-500 text-xs font-semibold border-b border-gray-200">
                      <th className="py-3 px-4">물성 항목</th>
                      <th className="py-3 px-4 text-center">기준 목표값</th>
                      <th className="py-3 px-4 text-right">Batch A ({batchA.id})</th>
                      <th className="py-3 px-4 text-right">Batch B ({batchB.id})</th>
                      <th className="py-3 px-4 text-right">Delta (B - A)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {properties.map(prop => {
                      const valA = batchA.properties[prop.id] ?? 0;
                      const valB = batchB.properties[prop.id] ?? 0;
                      const delta = Number((valB - valA).toFixed(2));
                      const percentChange = valA !== 0 ? Number(((delta / valA) * 100).toFixed(1)) : 0;

                      return (
                        <tr key={prop.id} className="hover:bg-gray-50 transition">
                          <td className="py-3 px-4">
                            <div className="font-semibold text-gray-900">{prop.name}</div>
                            <div className="text-[11px] text-gray-400">{prop.category} ({prop.unit})</div>
                          </td>
                          <td className="py-3 px-4 text-center font-mono text-xs text-gray-600">
                            {prop.targetValue !== undefined ? `${prop.targetValue} ${prop.unit}` : '-'}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-gray-900">
                            {valA} <span className="text-xs text-gray-500 font-normal">{prop.unit}</span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-[#A51C30]">
                            {valB} <span className="text-xs text-gray-500 font-normal">{prop.unit}</span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold">
                            <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-xs ${
                              delta > 0
                                ? 'bg-emerald-50 text-emerald-700'
                                : delta < 0
                                ? 'bg-rose-50 text-rose-700'
                                : 'bg-gray-100 text-gray-600'
                            }`}>
                              {delta > 0 ? <TrendingUp className="w-3 h-3" /> : delta < 0 ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                              <span>{delta > 0 ? `+${delta}` : delta} {prop.unit} ({percentChange > 0 ? `+${percentChange}%` : `${percentChange}%`})</span>
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-gray-800 hover:bg-gray-900 text-white rounded-lg text-sm font-semibold shadow transition"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
