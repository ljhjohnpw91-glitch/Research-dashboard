import React from 'react';
import { BarChart3, Beaker, Database, TrendingUp, Settings, FlaskConical, Shield, User } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  batchCount: number;
  propertyCount: number;
  currentUser: string | null;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  batchCount,
  propertyCount,
  currentUser,
  onLogout,
}) => {
  const tabs = [
    { id: 'dashboard', label: '대시보드', icon: BarChart3 },
    { id: 'batches', label: '실험 Batch 관리', icon: Beaker, badge: batchCount },
    { id: 'properties', label: '물성치 라이브러리', icon: Database, badge: propertyCount },
    { id: 'trends', label: '연구 분석 보고서', icon: TrendingUp },
    { id: 'notes', label: '연구원 비밀 메모', icon: Shield },
  ];

  return (
    <>
      {/* Sidebar for Bento Grid Theme */}
      <aside className="w-64 bg-[#7B1524] text-white flex flex-col py-6 border-r border-white/10 shrink-0 select-none">
        <div className="px-6 mb-8 flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center border border-white/20">
            <FlaskConical className="w-5 h-5 text-rose-200" />
          </div>
          <div>
            <div className="text-lg font-bold tracking-tight">LABCORE</div>
            <div className="text-[10px] text-rose-200 tracking-wider">R&D MANAGEMENT</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center justify-between px-6 py-3 text-sm transition text-left ${
                  isActive
                    ? 'bg-white/15 border-l-4 border-white font-semibold text-white'
                    : 'opacity-70 hover:opacity-100 hover:bg-white/5 text-rose-100'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </div>
                {tab.badge !== undefined && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/20 font-bold">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="px-6 pt-4 border-t border-white/10">
          <div className="flex items-center space-x-2 text-xs text-rose-200 opacity-85">
            <Settings className="w-4 h-4" />
            <span>시스템 버전 v2.5 (Supabase Auth)</span>
          </div>
        </div>
      </aside>

      {/* Top Header */}
      <header className="h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-8 sticky top-0 z-20">
        <h1 className="text-lg font-semibold text-[#1F2937]">
          연구팀 일정 및 실험 데이터 통합 관리
        </h1>
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <div className="text-xs font-semibold text-[#1F2937]">{currentUser || '김민수 책임연구원'}</div>
            <div className="text-[10px] text-[#6B7280]">소재연구1팀 / R&D 센터</div>
          </div>
          <div className="w-9 h-9 rounded-full bg-[#A51C30] text-white flex items-center justify-center font-bold shadow-sm">
            {(currentUser ? currentUser[0] : '김').toUpperCase()}
          </div>
          <button
            onClick={onLogout}
            className="ml-2 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold transition"
          >
            로그아웃
          </button>
        </div>
      </header>
    </>
  );
};
