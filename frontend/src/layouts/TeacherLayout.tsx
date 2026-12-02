import { AvatarImage } from '../components/AvatarImage';
import { getMediaUrl } from '../services/api';
import React, { useState, Suspense } from 'react';
import { Outlet, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  BookOpen,
  GraduationCap,
  UserCheck,
  Car,
  Menu,
  LogOut,
  KeyRound,
  ShieldCheck,
  HelpCircle,
} from 'lucide-react';
import { ChangePasswordModal } from '../components/ChangePasswordModal';

const PageLoadingFallback = () => (
  <div className="flex flex-col items-center justify-center py-28 space-y-4">
    <div className="w-10 h-10 border-4 border-[#1e4e8c]/15 border-t-[#1e4e8c] rounded-full animate-spin"></div>
    <div className="text-xs text-slate-500 font-semibold">
      Đang tải dữ liệu giảng dạy...
    </div>
  </div>
);

export const TeacherLayout: React.FC = () => {
  const { user, loading, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isChangePassOpen, setIsChangePassOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f6f8] flex items-center justify-center">
        <PageLoadingFallback />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Active path checking
  const pathname = location.pathname;
  const isCoursesActive = pathname === '/gv' || pathname.startsWith('/gv/khoahoc');
  const isStudentsActive = pathname.startsWith('/gv/hocvien');
  const isAccountActive = pathname.startsWith('/gv/taikhoan');

  return (
    <div className="min-h-screen bg-[#f5f6f8] text-slate-900 flex">
      {/* 1. SIDEBAR DÀNH CHO GIÁO VIÊN */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-40 bg-white border-r border-[#e2e5ec] flex flex-col transition-all duration-300 ${
          isCollapsed ? 'w-20' : 'w-72'
        }`}
      >
        {/* Brand Header */}
        <div className="h-20 flex items-center justify-between px-5 border-b border-[#e2e5ec] bg-white">
          {!isCollapsed && (
            <div
              onClick={() => navigate('/gv/khoahoc')}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-xl bg-[#1e4e8c] flex items-center justify-center text-white transition-colors group-hover:bg-[#163b6b]">
                <Car className="w-6 h-6 stroke-[2.2]" />
              </div>
              <div className="flex flex-col">
                <span className="font-heading font-extrabold text-sm text-slate-900 tracking-tight flex items-center gap-1.5">
                  LMS ĐÀO TẠO
                  <span className="px-1.5 py-0.5 rounded text-[9px] bg-[#eef4fc] text-[#1e4e8c] font-bold border border-[#c7daf4]">
                    GIÁO VIÊN
                  </span>
                </span>
                <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">
                  Cổng Giảng Dạy & Giám Sát
                </span>
              </div>
            </div>
          )}

          {isCollapsed && (
            <div
              onClick={() => navigate('/gv/khoahoc')}
              className="w-full flex justify-center cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-[#1e4e8c] flex items-center justify-center text-white">
                <Car className="w-6 h-6 stroke-[2.2]" />
              </div>
            </div>
          )}

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={isCollapsed ? 'Mở rộng Menu' : 'Thu gọn Menu'}
            className={`p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer ${
              isCollapsed ? 'hidden' : 'block'
            }`}
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto py-6 px-3.5 space-y-2 scrollbar-thin">
          {isCollapsed && (
            <div className="flex justify-center mb-4">
              <button
                onClick={() => setIsCollapsed(false)}
                title="Mở rộng menu"
                className="p-2.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Menu 1: Khóa học */}
          <button
            onClick={() => navigate('/gv/khoahoc')}
            className={`w-full flex items-center gap-3.5 px-3.5 py-3.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              isCoursesActive
                ? 'bg-[#eef4fc] text-[#1e4e8c] font-bold border border-[#c7daf4]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
            }`}
            title="Khóa học phụ trách"
          >
            <BookOpen className="w-5 h-5 shrink-0" />
            {!isCollapsed && (
              <div className="flex-1 text-left flex items-center justify-between">
                <span>Khóa học</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isCoursesActive
                      ? 'bg-[#1e4e8c] text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Phụ trách
                </span>
              </div>
            )}
          </button>

          {/* Menu 2: Học viên */}
          <button
            onClick={() => navigate('/gv/hocvien')}
            className={`w-full flex items-center gap-3.5 px-3.5 py-3.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              isStudentsActive
                ? 'bg-[#eef4fc] text-[#1e4e8c] font-bold border border-[#c7daf4]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
            }`}
            title="Học viên phụ trách"
          >
            <GraduationCap className="w-5 h-5 shrink-0" />
            {!isCollapsed && (
              <div className="flex-1 text-left flex items-center justify-between">
                <span>Học viên</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isStudentsActive
                      ? 'bg-[#1e4e8c] text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Theo dõi
                </span>
              </div>
            )}
          </button>

          {/* Menu 3: Thông tin tài khoản */}
          <button
            onClick={() => navigate('/gv/taikhoan')}
            className={`w-full flex items-center gap-3.5 px-3.5 py-3.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              isAccountActive
                ? 'bg-[#eef4fc] text-[#1e4e8c] font-bold border border-[#c7daf4]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
            }`}
            title="Thông tin tài khoản"
          >
            <UserCheck className="w-5 h-5 shrink-0" />
            {!isCollapsed && (
              <div className="flex-1 text-left flex items-center justify-between">
                <span>Thông tin tài khoản</span>
                <ShieldCheck className="w-4 h-4 opacity-70" />
              </div>
            )}
          </button>
        </div>

        {/* Teacher Bottom Info Card & Logout */}
        <div className="p-3.5 border-t border-[#e2e5ec] bg-[#f8f9fb]">
          <div
            className={`flex items-center ${
              isCollapsed ? 'justify-center' : 'justify-between'
            } gap-2`}
          >
            {!isCollapsed && (
              <div className="flex items-center gap-2.5 overflow-hidden">
                <AvatarImage
                  src={user.avatarUrl}
                  alt={user.hoVaTen}
                  className="w-9 h-9 rounded-xl object-cover border border-[#c7daf4] shrink-0"
                  fallback={
                    <div className="w-9 h-9 rounded-xl bg-[#1e4e8c] flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {user.hoVaTen ? user.hoVaTen.charAt(0).toUpperCase() : 'G'}
                    </div>
                  }
                />
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-bold text-slate-900 truncate">
                    {user.hoVaTen || user.tenDangNhap}
                  </span>
                  <span className="text-[10px] text-[#1e4e8c] font-semibold truncate">
                    Giáo viên đào tạo #{user.maNguoiDung}
                  </span>
                </div>
              </div>
            )}

            <button
              onClick={logout}
              title="Đăng xuất"
              className="p-2 rounded-xl text-slate-500 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. KHU VỰC NỘI DUNG CHÍNH */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 min-h-screen ${
          isCollapsed ? 'ml-20' : 'ml-72'
        }`}
      >
        {/* TOP HEADER DÀNH CHO GIÁO VIÊN */}
        <header className="h-20 bg-white border-b border-[#e2e5ec] px-6 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <div>
              <h2 className="text-base sm:text-lg font-heading font-extrabold text-slate-900 flex items-center gap-2">
                <span>Cổng Quản Lý & Giám Sát Giảng Dạy Lái Xe</span>
                <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#eef4fc] text-[#1e4e8c] border border-[#c7daf4]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1e4e8c]"></span>
                  Vai trò: Giáo viên
                </span>
              </h2>
              <p className="text-xs text-slate-500 font-medium hidden sm:block">
                Hệ thống theo dõi tiến độ đào tạo lý thuyết và thực hành chuẩn Sở GTVT
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick Profile Pill */}
            <div
              onClick={() => navigate('/gv/taikhoan')}
              className="flex items-center gap-3 p-1.5 pr-3 rounded-2xl hover:bg-[#f5f6f8] border border-transparent hover:border-[#e2e5ec] cursor-pointer transition-all"
            >
              <AvatarImage
                src={user.avatarUrl}
                alt={user.hoVaTen}
                className="w-9 h-9 rounded-xl object-cover border border-[#c7daf4] shrink-0"
                fallback={
                  <div className="w-9 h-9 rounded-xl bg-[#1e4e8c] flex items-center justify-center font-bold text-white text-sm shrink-0">
                    {user.hoVaTen ? user.hoVaTen.charAt(0).toUpperCase() : 'G'}
                  </div>
                }
              />
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-bold text-slate-900">
                  {user.hoVaTen || user.tenDangNhap}
                </span>
                <span className="text-[10px] font-semibold text-[#1e4e8c]">
                  Giáo viên giảng dạy
                </span>
              </div>
            </div>

            {/* Đổi mật khẩu nhanh */}
            <button
              onClick={() => setIsChangePassOpen(true)}
              title="Đổi mật khẩu"
              className="p-2.5 rounded-xl border border-[#e2e5ec] text-slate-600 hover:text-[#1e4e8c] hover:bg-[#eef4fc] hover:border-[#c7daf4] transition-all cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
            </button>

            {/* Đăng xuất */}
            <button
              onClick={logout}
              title="Đăng xuất"
              className="p-2.5 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* CONTAINER CHÍNH */}
        <main className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto">
          <Suspense fallback={<PageLoadingFallback />}>
            <Outlet />
          </Suspense>
        </main>

        {/* FOOTER BẢN QUYỀN */}
        <footer className="py-4 px-8 border-t border-[#e2e5ec] bg-white text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            © 2026 Cổng Quản Lý Giảng Dạy - Trung Tâm Đào Tạo Lái Xe.
          </div>
          <div className="font-medium text-slate-500">
            Phiên bản Giảng Viên 2.0 — Hệ thống Đào tạo &amp; Sát hạch GPLX
          </div>
        </footer>
      </div>

      {/* MODAL ĐỔI MẬT KHẨU */}
      <ChangePasswordModal
        isOpen={isChangePassOpen}
        onClose={() => setIsChangePassOpen(false)}
      />
    </div>
  );
};

export default TeacherLayout;
