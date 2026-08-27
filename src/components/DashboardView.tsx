import React from 'react';
import { Batch, PropertyItem } from '../types';
import { Beaker, CheckCircle2, Clock, Calendar, ArrowUpRight, Plus, Database, TrendingUp, Sparkles } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line } from 'recharts';

interface DashboardViewProps {
  batches: Batch[];
  properties: PropertyItem[];
  onNavigate: (tab: string) => void;
  onOpenNewBatchModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  batches,
  properties,
  onNavigate,
  onOpenNewBatchModal,
}) => {
  const totalBatches = batches.length;
  const completedBatches = batches.filter(b => b.status === '완료').length;
  const inProgressBatches = batches.filter(b => b.status === '진행중').length;
  const completionRate = totalBatches > 0 ? Math.round((completedBatches / totalBatches) * 100) : 0;

  const recentBatches = [...batches].reverse().slice(0, 5);

  // Mini chart data for trend card preview
  const firstPropId = properties[0]?.id;
  const miniChartData = batches.map(b => ({
    id: b.id,
    val: firstPropId ? (b.properties[firstPropId] ?? 0) : 0,
  }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
      {/* Card 1: In Progress Batches */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 flex flex-col justify-between shadow-sm hover:shadow transition">
        <div>
          <div className="text-[13px] font-bold text-[#6B7280] uppercase tracking-wider flex justify-between items-center mb-3">
            <span>진행중인 BATCH</span>
            <Beaker className="w-4 h-4 text-[#A51C30]" />
          </div>
          <div className="text-3xl font-extrabold text-[#A51C30]">
            {inProgressBatches} <span className="text-sm text-[#6B7280] font-normal">건</span>
          </div>
        </div>
        <div className="text-xs text-[#166534] font-medium mt-4 flex items-center space-x-1">
          <span>전체 {totalBatches}개 배치 중 활성 실험</span>
        </div>
      </div>

      {/* Card 2: Completion Rate */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 flex flex-col justify-between shadow-sm hover:shadow transition">
        <div>
          <div className="text-[13px] font-bold text-[#6B7280] uppercase tracking-wider flex justify-between items-center mb-3">
            <span>실험 완료율</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-extrabold text-[#A51C30]">
            {completionRate}<span className="text-sm text-[#6B7280] font-normal">%</span>
          </div>
        </div>
        <div className="text-xs text-[#A51C30] font-medium mt-4">
          완료 {completedBatches}건 / 총 {totalBatches}건
        </div>
      </div>

      {/* Card 3: Quick Property Tags (span 2 on md+) */}
      <div className="md:col-span-2 bg-white border border-[#E5E7EB] rounded-xl p-5 flex flex-col justify-between shadow-sm hover:shadow transition">
        <div className="text-[13px] font-bold text-[#6B7280] uppercase tracking-wider flex justify-between items-center mb-3">
          <span>최근 물성치 항목 리스트</span>
          <button
            onClick={() => onNavigate('properties')}
            className="text-[#A51C30] text-[11px] font-semibold hover:underline cursor-pointer flex items-center space-x-0.5"
          >
            <span>항목 관리</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
        <div className="flex flex-wrap gap-2 my-2">
          {properties.map((p, idx) => (
            <span
              key={p.id}
              className={`px-2.5 py-1 rounded text-xs font-semibold ${
                idx === 0
                  ? 'bg-[#A51C30] text-white shadow-sm'
                  : 'bg-gray-100 text-[#1F2937] border border-gray-200'
              }`}
            >
              {p.name} ({p.unit})
            </span>
          ))}
          <button
            onClick={() => onNavigate('properties')}
            className="px-2.5 py-1 rounded text-xs font-semibold bg-gray-50 text-[#A51C30] border border-dashed border-[#A51C30]/50 hover:bg-rose-50 transition"
          >
            + 신규 등록
          </button>
        </div>
      </div>

      {/* Card 4: Batch Table (span 3, row span 2) */}
      <div className="md:col-span-3 bg-white border border-[#E5E7EB] rounded-xl p-5 flex flex-col shadow-sm">
        <div className="text-[13px] font-bold text-[#6B7280] uppercase tracking-wider flex justify-between items-center mb-4">
          <span>실험 BATCH 목록</span>
          <button
            onClick={onOpenNewBatchModal}
            className="text-[#A51C30] text-[11px] font-bold hover:underline cursor-pointer flex items-center space-x-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>신규 Batch 등록</span>
          </button>
        </div>

        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="text-gray-500 border-b border-[#E5E7EB] text-xs font-semibold">
                <th className="py-2.5 px-3">Batch ID</th>
                <th className="py-2.5 px-3">실험명</th>
                <th className="py-2.5 px-3">담당자</th>
                <th className="py-2.5 px-3">상태</th>
                <th className="py-2.5 px-3 text-right">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentBatches.map((batch) => {
                const statusStyles: Record<string, string> = {
                  '완료': 'bg-[#DCFCE7] text-[#166534]',
                  '진행중': 'bg-[#FEF3C7] text-[#92400E]',
                  '계획중': 'bg-blue-50 text-blue-700',
                  '보류': 'bg-gray-100 text-gray-700',
                };
                return (
                  <tr key={batch.id} className="hover:bg-gray-50 transition">
                    <td className="py-3 px-3 font-mono text-xs font-bold text-[#A51C30]">{batch.id}</td>
                    <td className="py-3 px-3 font-medium text-[#1F2937]">{batch.title}</td>
                    <td className="py-3 px-3 text-gray-600 text-xs">{batch.researcher}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${statusStyles[batch.status] || 'bg-gray-100 text-gray-700'}`}>
                        {batch.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => onNavigate('batches')}
                        className="text-xs text-[#A51C30] hover:underline font-semibold"
                      >
                        상세보기
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Card 5: Trend Preview Card (span 1, row span 2) */}
      <div className="md:col-span-1 bg-white border border-[#E5E7EB] rounded-xl p-5 flex flex-col justify-between shadow-sm">
        <div>
          <div className="text-[13px] font-bold text-[#6B7280] uppercase tracking-wider flex justify-between items-center mb-2">
            <span>물성별 경향성</span>
            <button
              onClick={() => onNavigate('trends')}
              className="text-[#A51C30] text-[11px] font-bold hover:underline"
            >
              상세보기
            </button>
          </div>
          <p className="text-xs text-gray-500 mb-3">{properties[0]?.name || '주요 물성치'} 추이 요약</p>
        </div>

        <div className="h-40 w-full my-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={miniChartData}>
              <Line type="monotone" dataKey="val" stroke="#A51C30" strokeWidth={2.5} dot={{ r: 3, fill: '#A51C30' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="text-[11px] text-center text-[#6B7280] mt-2 border-t border-gray-100 pt-2">
          시간 경과 대비 {properties[0]?.name || '물성'} 상관계수 분석
        </div>
      </div>
    </div>
  );
};
