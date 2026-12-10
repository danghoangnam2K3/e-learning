import React, { useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { KeyRound, X, CheckCircle2, AlertCircle, ShieldAlert, LogOut } from 'lucide-react';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  forced?: boolean;
  userCCCD?: string;
  onLogout?: () => void;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  isOpen,
  onClose,
  forced = false,
  userCCCD,
  onLogout,
}) => {
  const { updateUser } = useAuth();
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedOld = oldPass.trim();
    const trimmedNew = newPass.trim();
    const trimmedConfirm = confirmPass.trim();

    if (trimmedNew.length < 6) {
      setMsg({ text: 'Mật khẩu mới phải có tối thiểu 6 ký tự.', type: 'error' });
      return;
    }
    if (trimmedNew !== trimmedConfirm) {
      setMsg({ text: 'Mật khẩu xác nhận không trùng khớp.', type: 'error' });
      return;
    }
    if (trimmedNew === trimmedOld) {
      setMsg({ text: 'Mật khẩu mới phải khác mật khẩu hiện tại.', type: 'error' });
      return;
    }
    if (userCCCD && trimmedNew === userCCCD.trim()) {
      setMsg({ text: 'Mật khẩu mới không được trùng với số CCCD của bạn.', type: 'error' });
      return;
    }

    setLoading(true);
    setMsg(null);
    try {
      await api.changePassword(trimmedOld, trimmedNew);
      setMsg({ text: 'Đổi mật khẩu thành công! Đang mở khóa không gian học tập...', type: 'success' });
      setTimeout(() => {
        updateUser({ batBuocDoiMatKhau: false });
        onClose();
        setOldPass('');
        setNewPass('');
        setConfirmPass('');
        setMsg(null);
      }, 1000);
    } catch (err: any) {
      setMsg({ text: err.message || 'Không thể đổi mật khẩu.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-[#e2e5ec] p-5 sm:p-6 shadow-2xl relative">
        {!forced && (
          <button
            onClick={onClose}
            className="absolute right-4 top-4 text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <h3 className="text-lg font-bold font-heading text-slate-900 flex items-center gap-2 mb-3">
          <KeyRound className="w-5 h-5 text-[#1e4e8c]" />
          {forced ? 'Yêu Cầu Đổi Mật Khẩu Lần Đầu' : 'Đổi Mật Khẩu Tài Khoản'}
        </h3>

        {forced && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed mb-4">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-900 mb-0.5">Bảo mật tài khoản học viên</p>
              <p className="text-amber-800">
                Đây là lần đăng nhập đầu tiên bằng mật khẩu mặc định (<strong>số CCCD</strong>). Vui lòng đổi sang mật khẩu cá nhân mới (tối thiểu 6 ký tự, khác số CCCD) để tiếp tục vào học.
              </p>
            </div>
          </div>
        )}

        {msg && (
          <div
            className={`flex items-center gap-2 p-3 rounded-xl text-xs font-medium border mb-4 ${
              msg.type === 'success'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-red-50 text-red-700 border-red-200'
            }`}
          >
            {msg.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{msg.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div>
            <label className="block text-slate-700 font-semibold text-xs mb-1">
              {forced ? 'Mật khẩu hiện tại (Nhập số CCCD của bạn) *' : 'Mật khẩu hiện tại *'}
            </label>
            <input
              type="password"
              required
              placeholder={forced ? 'Nhập số CCCD hiện tại' : 'Nhập mật khẩu hiện tại'}
              value={oldPass}
              onChange={(e) => setOldPass(e.target.value)}
              className="w-full px-3 py-2 bg-[#f8f9fb] border border-[#e2e5ec] rounded-xl text-slate-900 focus:outline-none focus:border-[#1e4e8c] focus:bg-white transition-colors"
            />
          </div>
          <div>
            <label className="block text-slate-700 font-semibold text-xs mb-1">
              Mật khẩu mới (Tối thiểu 6 ký tự, khác số CCCD) *
            </label>
            <input
              type="password"
              required
              minLength={6}
              placeholder="Nhập mật khẩu mới"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              className="w-full px-3 py-2 bg-[#f8f9fb] border border-[#e2e5ec] rounded-xl text-slate-900 focus:outline-none focus:border-[#1e4e8c] focus:bg-white transition-colors"
            />
          </div>
          <div>
            <label className="block text-slate-700 font-semibold text-xs mb-1">Xác nhận mật khẩu mới *</label>
            <input
              type="password"
              required
              minLength={6}
              placeholder="Nhập lại mật khẩu mới"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              className="w-full px-3 py-2 bg-[#f8f9fb] border border-[#e2e5ec] rounded-xl text-slate-900 focus:outline-none focus:border-[#1e4e8c] focus:bg-white transition-colors"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            {forced ? (
              onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="px-4 py-2 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 font-semibold text-xs cursor-pointer transition-colors inline-flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" /> Đăng xuất
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-[#e2e5ec] text-slate-600 hover:bg-slate-100 font-semibold text-xs cursor-pointer transition-colors"
              >
                Hủy
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-[#1e4e8c] hover:bg-[#163b6b] text-white font-bold text-xs cursor-pointer transition-colors disabled:opacity-50"
            >
              {loading ? 'Đang cập nhật...' : forced ? 'Đổi mật khẩu & Vào học' : 'Cập nhật mật khẩu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
