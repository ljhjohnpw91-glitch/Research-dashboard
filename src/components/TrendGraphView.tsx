import React, { useState } from 'react';
import { Batch, PropertyItem } from '../types';
import { TrendingUp, BarChart2, Calculator, Info, Sparkles, Filter } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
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
  const [viewMode, setViewMode] = useState<'single' | 'correlation' | 'formula'>('single');

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [tagFilter, setTagFilter] = useState<string>('ALL');

  const allTags = Array.from(new Set(batches.flatMap(b => b.tags || [])));

  const filteredBatches = batches.filter(b => {
    const matchStatus = statusFilter === 'ALL' || b.status === statusFilter;
    const matchTag = tagFilter === 'ALL' || (b.tags && b.tags.includes(tagFilter));
    return matchStatus && matchTag;
  });

  // Single trend state
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>(
    properties.length > 0 ? properties[0].id : ''
  );
  const [chartType, setChartType] = useState<'line' | 'bar'>('line');

  // Correlation state (X vs Y)
  const [propXId, setPropXId] = useState<string>(properties[0]?.id || '');
  const [propYId, setPropYId] = useState<string>(properties[1]?.id || properties[0]?.id || '');

  // Theoretical formula simulation tool state
  const [inputPropId, setInputPropId] = useState<string>(properties[0]?.id || '');
  const [targetPropId, setTargetPropId] = useState<string>(properties[1]?.id || properties[0]?.id || '');
  const [formulaType, setFormulaType] = useState<'linear' | 'quadratic' | 'exponential'>('linear');
  const [paramA, setParamA] = useState<number>(1.2);
  const [paramB, setParamB] = useState<number>(10.0);
  const [customFormulaText, setCustomFormulaText] = useState<string>('a * X + b');

  const inputProp = properties.find(p => p.id === inputPropId);
  const targetProp = properties.find(p => p.id === targetPropId);
  const selectedProperty = properties.find(p => p.id === selectedPropertyId);
  const propX = properties.find(p => p.id === propXId);
  const propY = properties.find(p => p.id === propYId);

  // Single trend data
  const chartData = filteredBatches
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .map(batch => ({
      batchId: batch.id,
      title: batch.title,
      researcher: batch.researcher,
      status: batch.status,
      date: batch.startDate,
      value: selectedPropertyId ? (batch.properties[selectedPropertyId] ?? 0) : 0,
    }));

  // Correlation data (X vs Y)
  const scatterData = filteredBatches.map(batch => ({
    batchId: batch.id,
    title: batch.title,
    x: propXId ? (batch.properties[propXId] ?? 0) : 0,
    y: propYId ? (batch.properties[propYId] ?? 0) : 0,
  }));

  // Theoretical formula simulation data (Cross-property prediction)
  const formulaData = filteredBatches.map(batch => {
    const xVal = inputPropId ? (batch.properties[inputPropId] ?? 0) : 0;
    const actualYVal = targetPropId ? (batch.properties[targetPropId] ?? 0) : 0;
    
    let predictedY = 0;
    if (formulaType === 'linear') {
      predictedY = xVal * paramA + paramB;
    } else if (formulaType === 'quadratic') {
      predictedY = paramA * Math.pow(xVal, 2) + paramB * xVal;
    } else if (formulaType === 'exponential') {
      predictedY = paramA * Math.exp(xVal * 0.05) + paramB;
    }
    
    return {
      batchId: batch.id,
      title: batch.title,
      실측값Y: actualYVal,
      이론예측값Y: Number(predictedY.toFixed(2)),
      입력값X: xVal,
    };
  });

  return (
    <div className="space-y-6">
      {/* Header & Mode Switcher */}
      <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">연구 분석 보고서 및 경향성 그래프</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            물성치 간 상관관계 분석 및 이론적 수식 시뮬레이션을 통해 실험의 정확성을 향상시키세요.
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setViewMode('single')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition ${
              viewMode === 'single' ? 'bg-[#5c0617] text-white shadow-sm' : 'text-gray-700 hover:text-black'
            }`}
          >
            단일 트렌드
          </button>
          <button
            onClick={() => setViewMode('correlation')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition ${
              viewMode === 'correlation' ? 'bg-[#5c0617] text-white shadow-sm' : 'text-gray-700 hover:text-black'
            }`}
          >
            물성 간 상관관계 (X vs Y)
          </button>
          <button
            onClick={() => setViewMode('formula')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition ${
              viewMode === 'formula' ? 'bg-[#5c0617] text-white shadow-sm' : 'text-gray-700 hover:text-black'
            }`}
          >
            이론 수식 시뮬레이터
          </button>
        </div>
      </div>

      {/* Global Filter Bar: Status & Tag Filters */}
      <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-gray-500" />
          <span className="text-xs font-semibold text-gray-700 uppercase">태그별 필터:</span>
          <select
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            className="bg-gray-50 border border-gray-300 rounded-lg text-sm px-3.5 py-1.5 font-medium focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
          >
            <option value="ALL">전체 태그 ({allTags.length}개)</option>
            {allTags.map(tag => (
              <option key={tag} value={tag}>#{tag}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
          <span className="text-xs font-semibold text-gray-700 uppercase">진척도 필터:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-gray-50 border border-gray-300 rounded-lg text-sm px-3.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
          >
            <option value="ALL">전체 상태</option>
            <option value="완료">완료된 실험</option>
            <option value="진행중">진행 중 실험</option>
            <option value="계획중">계획중</option>
            <option value="보류">보류</option>
          </select>
        </div>
      </div>

      {/* MODE 1: SINGLE TREND */}
      {viewMode === 'single' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="flex items-center space-x-3 w-full sm:w-auto">
              <span className="text-xs font-semibold text-gray-700 uppercase shrink-0">분석 물성치:</span>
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

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setChartType('line')}
                className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center space-x-1 ${chartType === 'line' ? 'bg-[#5c0617] text-white' : 'bg-gray-100 text-gray-700'}`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>라인 트렌드</span>
              </button>
              <button
                onClick={() => setChartType('bar')}
                className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center space-x-1 ${chartType === 'bar' ? 'bg-[#5c0617] text-white' : 'bg-gray-100 text-gray-700'}`}
              >
                <BarChart2 className="w-3.5 h-3.5" />
                <span>막대 비교</span>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
              <div>
                <span className="text-xs bg-rose-50 text-[#5c0617] font-semibold px-2.5 py-0.5 rounded border border-rose-100">
                  {selectedProperty?.category || '물성 분석'}
                </span>
                <h3 className="text-lg font-bold text-gray-900 mt-1">
                  {selectedProperty ? `${selectedProperty.name} 배치별 추이` : '물성치 선택'}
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
                  조건에 해당하는 실험 데이터가 없습니다.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  {chartType === 'line' ? (
                    <LineChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 30 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="batchId" tick={{ fontSize: 12, fill: '#6b7280' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} unit={` ${selectedProperty?.unit || ''}`} />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload;
                            return (
                              <div className="bg-gray-900 text-white p-3 rounded-lg shadow-lg text-xs space-y-1">
                                <div className="font-bold text-rose-300">{data.batchId} : {data.title}</div>
                                <div>담당자: {data.researcher} ({data.status})</div>
                                <div>측정일: {data.date}</div>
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
                          stroke="#5c0617"
                          strokeDasharray="4 4"
                          label={{ value: `목표값 (${selectedProperty.targetValue})`, fill: '#5c0617', fontSize: 11, position: 'top' }}
                        />
                      )}
                      <Line type="monotone" dataKey="value" name={selectedProperty?.name || '측정값'} stroke="#5c0617" strokeWidth={3} dot={{ r: 5, fill: '#5c0617' }} />
                    </LineChart>
                  ) : (
                    <BarChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 30 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="batchId" tick={{ fontSize: 12, fill: '#6b7280' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} unit={` ${selectedProperty?.unit || ''}`} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="value" name={selectedProperty?.name || '측정값'} fill="#5c0617" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  )}
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: CORRELATION (X vs Y) */}
      {viewMode === 'correlation' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="flex items-center space-x-4 w-full">
              <div className="flex items-center space-x-2 flex-1">
                <span className="text-xs font-semibold text-gray-700 uppercase shrink-0">X축 물성:</span>
                <select
                  value={propXId}
                  onChange={(e) => setPropXId(e.target.value)}
                  className="bg-gray-50 border border-gray-300 rounded-lg text-sm px-3 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-[#5c0617] w-full"
                >
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.unit})</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center space-x-2 flex-1">
                <span className="text-xs font-semibold text-gray-700 uppercase shrink-0">Y축 물성:</span>
                <select
                  value={propYId}
                  onChange={(e) => setPropYId(e.target.value)}
                  className="bg-gray-50 border border-gray-300 rounded-lg text-sm px-3 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-[#5c0617] w-full"
                >
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.unit})</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="mb-6 pb-4 border-b border-gray-100">
              <span className="text-xs bg-rose-50 text-[#5c0617] font-semibold px-2.5 py-0.5 rounded border border-rose-100">
                상관관계 분석
              </span>
              <h3 className="text-lg font-bold text-gray-900 mt-1">
                {propX?.name} ({propX?.unit}) vs {propY?.name} ({propY?.unit}) 산점도 상관 분석
              </h3>
            </div>

            <div className="h-96 w-full">
              {scatterData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                  조건에 해당하는 실험 데이터가 없습니다.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" dataKey="x" name={propX?.name} unit={` ${propX?.unit}`} tick={{ fontSize: 12 }} />
                    <YAxis type="number" dataKey="y" name={propY?.name} unit={` ${propY?.unit}`} tick={{ fontSize: 12 }} />
                    <Tooltip
                      cursor={{ strokeDasharray: '3 3' }}
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-gray-900 text-white p-3 rounded-lg shadow-lg text-xs space-y-1">
                              <div className="font-bold text-rose-300">{data.batchId} : {data.title}</div>
                              <div>{propX?.name}: {data.x} {propX?.unit}</div>
                              <div>{propY?.name}: {data.y} {propY?.unit}</div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Scatter name="실험 배치 데이터" data={scatterData} fill="#5c0617" />
                  </ScatterChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: THEORETICAL FORMULA SIMULATOR */}
      {viewMode === 'formula' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">입력 물성치 (X)</label>
              <select
                value={inputPropId}
                onChange={(e) => setInputPropId(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 rounded-lg text-sm px-3 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
              >
                {properties.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.unit})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">타겟 예측 물성치 (Y)</label>
              <select
                value={targetPropId}
                onChange={(e) => setTargetPropId(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 rounded-lg text-sm px-3 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
              >
                {properties.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.unit})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">이론 수식 모델 유형</label>
              <select
                value={formulaType}
                onChange={(e) => {
                  const val = e.target.value as any;
                  setFormulaType(val);
                  if (val === 'linear') setCustomFormulaText('a * X + b');
                  else if (val === 'quadratic') setCustomFormulaText('a * X^2 + b * X');
                  else if (val === 'exponential') setCustomFormulaText('a * exp(0.05 * X) + b');
                }}
                className="w-full bg-gray-50 border border-gray-300 rounded-lg text-sm px-3 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
              >
                <option value="linear">선형 수식 (Linear: a*X + b)</option>
                <option value="quadratic">이차 수식 (Quadratic: a*X² + b*X)</option>
                <option value="exponential">지수 수식 (Exponential: a*e^(0.05*X) + b)</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <div className="flex-1">
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">파라미터 a</label>
                <input
                  type="number"
                  step="0.1"
                  value={paramA}
                  onChange={(e) => setParamA(parseFloat(e.target.value) || 0)}
                  className="w-full bg-gray-50 border border-gray-300 rounded px-2 py-2 text-sm font-mono text-right"
                />
              </div>
              <div className="flex-1">
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">파라미터 b</label>
                <input
                  type="number"
                  step="0.5"
                  value={paramB}
                  onChange={(e) => setParamB(parseFloat(e.target.value) || 0)}
                  className="w-full bg-gray-50 border border-gray-300 rounded px-2 py-2 text-sm font-mono text-right"
                />
              </div>
            </div>
          </div>

          {/* Custom Formula Expression Input */}
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center space-x-2 text-sm">
              <Sparkles className="w-4 h-4 text-[#5c0617]" />
              <span className="font-bold text-gray-900">사용자 정의 수식 표현식:</span>
            </div>
            <div className="flex items-center space-x-2 w-full sm:w-auto flex-1 max-w-lg">
              <input
                type="text"
                value={customFormulaText}
                onChange={(e) => setCustomFormulaText(e.target.value)}
                placeholder="예: a * X + b"
                className="w-full bg-white border border-rose-300 rounded px-3 py-1.5 text-sm font-mono text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#5c0617]"
              />
              <span className="text-xs text-gray-500 whitespace-nowrap">(X = {inputProp?.name || '입력물성'})</span>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
              <div>
                <span className="text-xs bg-rose-50 text-[#5c0617] font-semibold px-2.5 py-0.5 rounded border border-rose-100">
                  물성 간 상관관계 이론 예측
                </span>
                <h3 className="text-lg font-bold text-gray-900 mt-1">
                  {targetProp?.name} 실측값 vs {inputProp?.name} 기반 이론 예측값 비교
                </h3>
              </div>
              <div className="text-xs text-gray-500 bg-gray-50 p-2.5 rounded border">
                수식: <strong className="text-gray-900 font-mono">Y = {customFormulaText}</strong> (a={paramA}, b={paramB})
              </div>
            </div>

            <div className="h-96 w-full">
              {formulaData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                  조건에 해당하는 실험 데이터가 없습니다.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={formulaData} margin={{ top: 10, right: 30, left: 10, bottom: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="batchId" tick={{ fontSize: 12, fill: '#6b7280' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} unit={` ${targetProp?.unit || ''}`} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-gray-900 text-white p-3 rounded-lg shadow-lg text-xs space-y-1">
                              <div className="font-bold text-rose-300">{data.batchId} : {data.title}</div>
                              <div>입력값 X ({inputProp?.name}): {data.입력값X} {inputProp?.unit}</div>
                              <div className="text-emerald-300">실측값 Y ({targetProp?.name}): {data.실측값Y} {targetProp?.unit}</div>
                              <div className="text-blue-300 font-bold">이론 예측값 Y: {data.이론예측값Y} {targetProp?.unit}</div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="실측값Y" name={`${targetProp?.name || '타겟'} 실측값`} stroke="#5c0617" strokeWidth={2.5} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="이론예측값Y" name={`${inputProp?.name || '입력'} 기반 이론예측값`} stroke="#2563eb" strokeWidth={2.5} strokeDasharray="4 4" dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
