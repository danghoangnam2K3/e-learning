import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Car,
  ArrowRight,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, loginLoading, loginError } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = await login(username, password);
      if (user.maVaiTro === 'STUDENT') {
        navigate('/hoc');
      } else {
        navigate('/');
      }
    } catch {
      // Handled in context
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f6f8] flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      <div className="w-full max-w-md relative z-10 space-y-6">
        {/* Logo & Headline */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#1e4e8c] text-white mb-2 shadow-sm">
            <Car className="w-9 h-9 stroke-[2.2]" />
          </div>
          <h1 className="text-2xl font-extrabold font-heading tracking-tight text-slate-900 uppercase">
            Hệ Thống Đào Tạo Lái Xe
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            E-Learning &amp; Tự Động Hóa Báo Cáo Sát Hạch GPLX
          </p>
        </div>

        {/* Login Card */}
        <div className="akkhor-card p-8 border border-[#e2e5ec] space-y-6">
          <h2 className="text-base font-bold font-heading text-slate-900 text-center">
            Đăng Nhập Hệ Thống
          </h2>

          {loginError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {loginError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                Tên đăng nhập
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Nhập tên đăng nhập..."
                className="w-full px-4 py-2.5 bg-[#f8f9fb] border border-[#e2e5ec] rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#1e4e8c] focus:bg-white transition-colors"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                Mật khẩu
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 bg-[#f8f9fb] border border-[#e2e5ec] rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#1e4e8c] focus:bg-white transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 px-4 rounded-xl bg-[#1e4e8c] hover:bg-[#163b6b] text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loginLoading ? (
                <span>Đang xác thực...</span>
              ) : (
                <>
                  <span>Đăng nhập ngay</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;