import React, { useState } from 'react';
import { Batch, PropertyItem } from '../types';
import { TrendingUp, BarChart2, Filter, Sliders, Calendar, Download } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine
} from 'recharts';

interface TrendGraphViewProps {
  batches: Batch[];
  properties: PropertyItem[];
}

export const TrendGraphView: React.FC<TrendGraphViewProps> = ({ batches, properties }) => {
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>(
    properties.length > 0 ? properties[0].id : ''
  );
  const [chartType, setChartType] = useState<'line' | 'bar'>('line');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const selectedProperty = properties.find(p => p.id === selectedPropertyId);

  // Prepare chart data
  const chartData = batches
    .filter(b => statusFilter === 'ALL' || b.status === statusFilter)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .map(batch => ({
      batchId: batch.id,
      title: batch.title,
      researcher: batch.researcher,
      status: batch.status,
      date: batch.startDate,
      value: selectedPropertyId ? (batch.properties[selectedPropertyId] ?? 0) : 0,
    }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">실험 배치별 물성치 경향성 분석</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            등록된 실험 배치들의 물성치 변화 추이를 그래프로 확인하여 최적의 배합비와 조건을 도출하세요.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setChartType('line')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition ${
              chartType === 'line'
                ? 'bg-[#5c0617] text-white shadow'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>라인 트렌드</span>
          </button>
          <button
            onClick={() => setChartType('bar')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition ${
              chartType === 'bar'
                ? 'bg-[#5c0617] text-white shadow'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <BarChart2 className="w-4 h-4" />
            <span>막대 비교</span>
          </button>
        </div>
      </div>

      {/* Control Bar: Select Property & Filters */}
      <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <label className="text-xs font-semibold text-gray-700 uppercase shrink-0">분석 물성치:</label>
          <select
            value={selectedPropertyId}
            onChange={(e) => setSelectedPropertyId(e.target.value)}
            className="bg-gray-50 border border-gray-300 rounded-lg text-sm px-3.5 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-[#5c0617] w-full sm:w-64"
          >
            {properties.map(prop => (
              <option key={prop.id} value={prop.id}>
                {prop.name} ({prop.unit})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
          <span className="text-xs font-semibold text-gray-700 uppercase">상태 필터:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-gray-50 border border-gray-300 rounded-lg text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
          >
            <option value="ALL">전체 실험</option>
            <option value="완료">완료된 실험</option>
            <option value="진행중">진행 중 실험</option>
            <option value="계획중">계획중</option>
          </select>
        </div>
      </div>

      {/* Graph Card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs bg-rose-50 text-[#5c0617] font-semibold px-2.5 py-0.5 rounded border border-rose-100">
                {selectedProperty?.category || '물성 분석'}
              </span>
              <span className="text-xs text-gray-400">단위: {selectedProperty?.unit}</span>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mt-1">
              {selectedProperty ? `${selectedProperty.name} 경향성 분석 그래프` : '물성치를 선택해주세요'}
            </h3>
          </div>
          {selectedProperty?.targetValue !== undefined && (
            <div className="text-right">
              <span className="text-xs text-gray-500">기준 목표값</span>
              <div className="text-lg font-mono font-bold text-[#5c0617]">
                {selectedProperty.targetValue} {selectedProperty.unit}
              </div>
            </div>
          )}
        </div>

        <div className="h-96 w-full">
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-gray-400 text-sm">
              표시할 데이터가 없습니다. 조건을 변경해주세요.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'line' ? (
                <LineChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="batchId"
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                    angle={-20}
                    textAnchor="end"
                    height={40}
                  />
                  <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} unit={` ${selectedProperty?.unit || ''}`} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-gray-900 text-white p-3 rounded-lg shadow-lg text-xs space-y-1">
                            <div className="font-bold text-rose-300">{data.batchId} : {data.title}</div>
                            <div>담당자: {data.researcher}</div>
                            <div>일정: {data.date}</div>
                            <div className="font-mono font-bold text-emerald-400 pt-1 border-t border-gray-700">
                              측정값: {payload[0].value} {selectedProperty?.unit}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend />
                  {selectedProperty?.targetValue !== undefined && (
                    <ReferenceLine
                      y={selectedProperty.targetValue}
                      stroke="#dc2626"
                      strokeDasharray="4 4"
                      label={{ value: `목표값 (${selectedProperty.targetValue})`, fill: '#dc2626', fontSize: 11, position: 'top' }}
                    />
                  )}
                  <Line
                    type="monotone"
                    dataKey="value"
                    name={selectedProperty?.name || '측정값'}
                    stroke="#5c0617"
                    strokeWidth={3}
                    dot={{ r: 5, fill: '#5c0617', strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              ) : (
                <BarChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="batchId"
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                    angle={-20}
                    textAnchor="end"
                    height={40}
                  />
                  <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} unit={` ${selectedProperty?.unit || ''}`} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-gray-900 text-white p-3 rounded-lg shadow-lg text-xs space-y-1">
                            <div className="font-bold text-rose-300">{data.batchId} : {data.title}</div>
                            <div>담당자: {data.researcher}</div>
                            <div>일정: {data.date}</div>
                            <div className="font-mono font-bold text-emerald-400 pt-1 border-t border-gray-700">
                              측정값: {payload[0].value} {selectedProperty?.unit}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend />
                  {selectedProperty?.targetValue !== undefined && (
                    <ReferenceLine
                      y={selectedProperty.targetValue}
                      stroke="#dc2626"
                      strokeDasharray="4 4"
                      label={{ value: `목표값 (${selectedProperty.targetValue})`, fill: '#dc2626', fontSize: 11, position: 'top' }}
                    />
                  )}
                  <Bar
                    dataKey="value"
                    name={selectedProperty?.name || '측정값'}
                    fill="#5c0617"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};
