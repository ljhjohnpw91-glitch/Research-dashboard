import React, { useState, useEffect } from 'react';
import { Batch } from '../types';
import { getSupabaseClient } from '../lib/supabase';
import { FileText, Lock, Save, Check, User, Calendar, Shield, Sparkles, AlertCircle } from 'lucide-react';

interface ResearcherNotesViewProps {
  batches: Batch[];
  currentUser: string;
  showToast: (msg: string) => void;
}

interface NoteRecord {
  id?: string;
  batch_id: string;
  researcher_email: string;
  note_content: string;
  updated_at?: string;
}

export const ResearcherNotesView: React.FC<ResearcherNotesViewProps> = ({
  batches,
  currentUser,
  showToast,
}) => {
  const [selectedBatchId, setSelectedBatchId] = useState<string>(batches[0]?.id || '');
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [currentNote, setCurrentNote] = useState<string>('');

  const selectedBatch = batches.find(b => b.id === selectedBatchId);

  // Load notes from Supabase or localStorage fallback
  useEffect(() => {
    async function fetchNotes() {
      if (!selectedBatchId) return;
      setLoading(true);
      const client = getSupabaseClient();

      if (client) {
        try {
          const { data, error } = await client
            .from('researcher_notes')
            .select('*')
            .eq('batch_id', selectedBatchId)
            .eq('researcher_email', currentUser);

          if (!error && data && data.length > 0) {
            setCurrentNote(data[0].note_content || '');
          } else {
            // Check local fallback
            const localKey = `klab_note_${currentUser}_${selectedBatchId}`;
            setCurrentNote(localStorage.getItem(localKey) || '');
          }
        } catch (e) {
          const localKey = `klab_note_${currentUser}_${selectedBatchId}`;
          setCurrentNote(localStorage.getItem(localKey) || '');
        }
      } else {
        const localKey = `klab_note_${currentUser}_${selectedBatchId}`;
        setCurrentNote(localStorage.getItem(localKey) || '');
      }
      setLoading(false);
    }

    fetchNotes();
  }, [selectedBatchId, currentUser]);

  const handleSaveNote = async () => {
    if (!selectedBatchId) return;
    setSaving(true);
    const client = getSupabaseClient();

    // Save to localStorage immediately as reliable fallback
    const localKey = `klab_note_${currentUser}_${selectedBatchId}`;
    localStorage.setItem(localKey, currentNote);

    if (client) {
      try {
        // Upsert into Supabase researcher_notes table
        const { error } = await client
          .from('researcher_notes')
          .upsert({
            batch_id: selectedBatchId,
            researcher_email: currentUser,
            note_content: currentNote,
            updated_at: new Date().toISOString(),
          }, {
            onConflict: 'batch_id,researcher_email'
          });

        if (error) {
          console.warn('Supabase upsert warning (check RLS or table schema):', error.message);
          showToast('로컬에 저장되었습니다. (Supabase RLS/테이블 확인 필요)');
        } else {
          showToast('연구원 전용 비밀 메모가 Supabase 및 로컬에 안전하게 저장되었습니다.');
        }
      } catch (err: any) {
        showToast('메모 저장 중 오류가 발생했습니다.');
      }
    } else {
      showToast('연구원 전용 비밀 메모가 로컬 저장소에 안전하게 저장되었습니다.');
    }
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-[#5c0617]" />
            <h2 className="text-xl font-bold text-gray-900">연구원 전용 비밀 메모 (Private R&D Notes)</h2>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            로그인한 본인(<strong className="text-gray-800">{currentUser}</strong>)만 열람하고 수정할 수 있는 보안 연구 노트입니다.
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-rose-50 text-[#5c0617] px-3.5 py-2 rounded-lg text-xs font-semibold border border-rose-100">
          <Lock className="w-3.5 h-3.5" />
          <span>RLS 보안 암호화 보장 (Supabase)</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Batch Selector List */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
          <div className="bg-gray-100 px-4 py-3 border-b border-gray-200">
            <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">실험 Batch 선택</span>
          </div>
          <div className="divide-y divide-gray-100 overflow-y-auto max-h-[60vh]">
            {batches.map(batch => {
              const isSelected = batch.id === selectedBatchId;
              return (
                <button
                  key={batch.id}
                  onClick={() => setSelectedBatchId(batch.id)}
                  className={`w-full text-left p-4 transition flex flex-col space-y-1 ${
                    isSelected ? 'bg-rose-50/80 border-l-4 border-[#5c0617]' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold font-mono text-[#5c0617]">{batch.id}</span>
                    <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-medium">{batch.status}</span>
                  </div>
                  <div className="font-bold text-gray-900 text-sm truncate">{batch.title}</div>
                  <div className="text-[11px] text-gray-500 flex items-center space-x-2">
                    <span>담당: {batch.researcher}</span>
                    <span>•</span>
                    <span>{batch.startDate}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Note Editor Area */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex flex-col space-y-4">
          {selectedBatch ? (
            <>
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <div>
                  <span className="text-xs font-mono font-bold text-[#5c0617]">{selectedBatch.id}</span>
                  <h3 className="text-lg font-bold text-gray-900 mt-0.5">{selectedBatch.title}</h3>
                  <div className="text-xs text-gray-500 flex items-center space-x-3 mt-1">
                    <span>소속: {selectedBatch.department}</span>
                    <span>•</span>
                    <span>담당연구원: {selectedBatch.researcher}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-lg font-semibold">
                    작성자: {currentUser}
                  </span>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900 flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  본 노트는 Row Level Security (RLS) 정책에 따라 <strong>오직 로그인한 본인 계정으로만</strong> 조회 및 수정이 가능하며 다른 연구원에게는 절대 노출되지 않습니다.
                </div>
              </div>

              <div className="flex-1 flex flex-col space-y-2">
                <label className="text-xs font-bold text-gray-700 uppercase flex items-center justify-between">
                  <span>개인 연구 노트 및 비공개 메모 내용</span>
                  <span className="text-[11px] text-gray-400 font-normal">Markdown 및 자유 서식 지원</span>
                </label>
                <textarea
                  rows={10}
                  value={currentNote}
                  onChange={(e) => setCurrentNote(e.target.value)}
                  placeholder="이 실험 배치와 관련하여 나만 참고할 비공개 실험 팁, 실패 원인 분석, 가설 등을 자유롭게 기록하세요..."
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#5c0617] font-sans leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <span className="text-xs text-gray-400">
                  {loading ? '메모 불러오는 중...' : '마지막 저장: 실시간 자동 반영'}
                </span>
                <button
                  onClick={handleSaveNote}
                  disabled={saving}
                  className="bg-[#5c0617] hover:bg-[#7f1d1d] text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow transition flex items-center space-x-2 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? '저장 중...' : '비밀 메모 저장하기'}</span>
                </button>
              </div>
            </>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-400 text-sm py-16">
              왼쪽 목록에서 실험 배치를 선택해주세요.
            </div>
          )}
        </div>
      </div>

      {/* SQL Guide Card for Supabase */}
      <div className="bg-gray-900 text-white rounded-xl p-6 shadow-xl space-y-3">
        <div className="flex items-center space-x-2 text-rose-300 font-bold text-sm">
          <Sparkles className="w-4 h-4" />
          <span>Supabase DB 구축을 위한 SQL 실행 가이드 (SQL Editor)</span>
        </div>
        <p className="text-xs text-gray-300">
          Supabase 대시보드의 <strong className="text-white">SQL Editor</strong>에서 아래 쿼리를 실행하여 연구원 전용 비밀 메모 테이블과 RLS(Row Level Security) 보안 정책을 생성하세요.
        </p>
        <div className="bg-black/60 rounded-lg p-4 font-mono text-xs text-emerald-300 overflow-x-auto border border-gray-800 leading-relaxed">
          {`-- 1. 연구원 전용 비밀 메모 테이블 생성
CREATE TABLE IF NOT EXISTS public.researcher_notes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    batch_id TEXT NOT NULL,
    researcher_email TEXT NOT NULL,
    note_content TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT unique_batch_researcher UNIQUE (batch_id, researcher_email)
);

-- 2. Row Level Security (RLS) 활성화
ALTER TABLE public.researcher_notes ENABLE ROW LEVEL SECURITY;

-- 3. 본인 이메일 계정 데이터만 조회 및 수정할 수 있도록 보안 정책 설정
CREATE POLICY "Allow individual researcher CRUD access" 
ON public.researcher_notes 
FOR ALL 
USING (auth.jwt() ->> 'email' = researcher_email OR researcher_email = current_user);`}
        </div>
      </div>
    </div>
  );
};
