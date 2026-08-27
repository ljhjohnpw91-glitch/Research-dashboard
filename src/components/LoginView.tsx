import React, { useState } from 'react';
import { getSupabaseClient, getSupabaseCredentials } from '../lib/supabase';
import { SupabaseConfigModal } from './SupabaseConfigModal';
import { FlaskConical, Lock, Mail, User, ArrowRight, Settings, AlertCircle, CheckCircle2 } from 'lucide-react';

interface LoginViewProps {
  onLoginSuccess: (userEmail: string) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  const creds = getSupabaseCredentials();
  const isSupabaseConfigured = Boolean(creds.url && creds.key);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const client = getSupabaseClient();
    if (!client) {
      setErrorMessage('Supabase가 설정되지 않았습니다. 우측 상단의 "⚙️ Supabase 설정" 버튼을 눌러 프로젝트 URL과 Anon Key를 입력해주세요.');
      setIsConfigOpen(true);
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        const { data, error } = await client.auth.signUp({
          email: email.trim(),
          password: password,
        });
        if (error) throw error;
        if (data.session) {
          onLoginSuccess(data.user?.email || email);
        } else {
          setSuccessMessage('회원가입이 완료되었습니다. 이메일 인증을 확인하시거나 로그인해주세요.');
          setIsSignUp(false);
        }
      } else {
        const { data, error } = await client.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        });
        if (error) throw error;
        if (data.user) {
          onLoginSuccess(data.user.email || email);
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || '인증 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    onLoginSuccess('researcher@klab.re.kr (데모 계정)');
  };

  return (
    <div className="h-screen w-screen flex items-center justify-center bg-[#7B1524] text-white p-4 select-none relative">
      {/* Top right settings button */}
      <button
        onClick={() => setIsConfigOpen(true)}
        className="absolute top-6 right-6 bg-white/10 hover:bg-white/20 text-white px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 transition border border-white/20"
      >
        <Settings className="w-4 h-4 text-rose-200" />
        <span>Supabase 설정</span>
      </button>

      <div className="w-full max-w-md bg-white text-gray-900 rounded-2xl shadow-2xl p-8 space-y-6 animate-in fade-in zoom-in duration-200">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-[#7B1524] text-white rounded-xl mx-auto flex items-center justify-center shadow-md">
            <FlaskConical className="w-8 h-8 text-rose-200" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">LABCORE R&D</h1>
          <p className="text-xs text-gray-500">
            연구팀 실험 및 물성치 통합 관리 시스템 (Supabase 인증)
          </p>
        </div>

        {/* Supabase Status Banner */}
        <div className={`p-3 rounded-lg text-xs flex items-center justify-between ${
          isSupabaseConfigured ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'
        }`}>
          <div className="flex items-center space-x-2">
            <span className={`w-2.5 h-2.5 rounded-full ${isSupabaseConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
            <span>{isSupabaseConfigured ? 'Supabase 연동됨 (Auth 활성화)' : 'Supabase 미설정 (설정 필요)'}</span>
          </div>
          <button
            onClick={() => setIsConfigOpen(true)}
            className="text-[11px] font-bold underline text-[#7B1524]"
          >
            {isSupabaseConfigured ? '설정 변경' : '지금 설정'}
          </button>
        </div>

        {errorMessage && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-lg text-xs flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-3 rounded-lg text-xs flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">이메일 주소</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
              <input
                type="email"
                required
                placeholder="researcher@klab.re.kr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1524]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">비밀번호</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1524]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#7B1524] hover:bg-[#5c0617] text-white py-3 rounded-xl font-bold text-sm shadow-lg transition flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
          >
            <span>{loading ? '처리 중...' : isSignUp ? 'Supabase 회원가입' : '로그인'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center justify-between text-xs pt-2 border-t border-gray-100">
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-gray-600 hover:text-[#7B1524] font-medium"
          >
            {isSignUp ? '이미 계정이 있으신가요? 로그인' : '계정이 없으신가요? 회원가입'}
          </button>

          <button
            type="button"
            onClick={handleDemoLogin}
            className="text-[#7B1524] font-bold hover:underline"
          >
            체험용 데모 로그인 →
          </button>
        </div>
      </div>

      {isConfigOpen && (
        <SupabaseConfigModal
          onClose={() => setIsConfigOpen(false)}
          onSuccess={() => {
            setSuccessMessage('Supabase 설정이 저장되었습니다.');
          }}
        />
      )}
    </div>
  );
};
