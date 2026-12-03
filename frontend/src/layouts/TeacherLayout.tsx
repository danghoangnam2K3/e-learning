import { AvatarImage } from '../components/AvatarImage';
import { getMediaUrl } from '../services/api';
import React, { useState, useEffect, Suspense } from 'react';
import { Outlet, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  BookOpen,
  GraduationCap,
  UserCheck,
  Car,
  Menu,
  X,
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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isChangePassOpen, setIsChangePassOpen] = useState(false);

  const effectiveCollapsed = isCollapsed && !isMobileMenuOpen;

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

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
      {/* Backdrop tối cho Mobile Drawer */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px] z-40 lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* 1. SIDEBAR DÀNH CHO GIÁO VIÊN */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 lg:z-40 bg-[#111318] border-r border-white/10 flex flex-col transition-all duration-300 w-72 ${
          isCollapsed ? 'lg:w-20' : 'lg:w-72'
        } ${isMobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'} lg:translate-x-0`}
      >
        {/* Brand Header */}
        <div className="h-16 sm:h-20 flex items-center justify-between px-4 sm:px-5 border-b border-white/10 bg-[#0c0e12]">
          {!effectiveCollapsed && (
            <div
              onClick={() => {
                setIsMobileMenuOpen(false);
                navigate('/gv/khoahoc');
              }}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-xl bg-[#1e4e8c] flex items-center justify-center text-white transition-colors group-hover:bg-[#163b6b]">
                <Car className="w-6 h-6 stroke-[2.2]" />
              </div>
              <div className="flex flex-col">
                <span className="font-heading font-extrabold text-sm text-white tracking-tight flex items-center gap-1.5">
                  LMS ĐÀO TẠO
                  <span className="px-1.5 py-0.5 rounded text-[9px] bg-white/10 text-blue-300 font-bold border border-white/15">
                    GIÁO VIÊN
                  </span>
                </span>
                <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">
                  Cổng Giảng Dạy & Giám Sát
                </span>
              </div>
            </div>
          )}

          {effectiveCollapsed && (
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
            className={`p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer hidden ${
              effectiveCollapsed ? '' : 'lg:block'
            }`}
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Đóng menu"
            className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto py-6 px-3.5 space-y-2 scrollbar-thin">
          {effectiveCollapsed && (
            <div className="hidden lg:flex justify-center mb-4">
              <button
                onClick={() => setIsCollapsed(false)}
                title="Mở rộng menu"
                className="p-2.5 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Menu 1: Khóa học */}
          <button
            onClick={() => {
              setIsMobileMenuOpen(false);
              navigate('/gv/khoahoc');
            }}
            className={`w-full flex items-center gap-3.5 px-3.5 py-3.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              isCoursesActive
                ? 'bg-[#1e4e8c] text-white font-semibold'
                : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
            }`}
            title="Khóa học phụ trách"
          >
            <BookOpen className="w-5 h-5 shrink-0" />
            {!effectiveCollapsed && (
              <div className="flex-1 text-left flex items-center justify-between">
                <span>Khóa học</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isCoursesActive
                      ? 'bg-white/20 text-white'
                      : 'bg-white/10 text-slate-300'
                  }`}
                >
                  Phụ trách
                </span>
              </div>
            )}
          </button>

          {/* Menu 2: Học viên */}
          <button
            onClick={() => {
              setIsMobileMenuOpen(false);
              navigate('/gv/hocvien');
            }}
            className={`w-full flex items-center gap-3.5 px-3.5 py-3.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              isStudentsActive
                ? 'bg-[#1e4e8c] text-white font-semibold'
                : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
            }`}
            title="Học viên phụ trách"
          >
            <GraduationCap className="w-5 h-5 shrink-0" />
            {!effectiveCollapsed && (
              <div className="flex-1 text-left flex items-center justify-between">
                <span>Học viên</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isStudentsActive
                      ? 'bg-white/20 text-white'
                      : 'bg-white/10 text-slate-300'
                  }`}
                >
                  Theo dõi
                </span>
              </div>
            )}
          </button>

          {/* Menu 3: Thông tin tài khoản */}
          <button
            onClick={() => {
              setIsMobileMenuOpen(false);
              navigate('/gv/taikhoan');
            }}
            className={`w-full flex items-center gap-3.5 px-3.5 py-3.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              isAccountActive
                ? 'bg-[#1e4e8c] text-white font-semibold'
                : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
            }`}
            title="Thông tin tài khoản"
          >
            <UserCheck className="w-5 h-5 shrink-0" />
            {!effectiveCollapsed && (
              <div className="flex-1 text-left flex items-center justify-between">
                <span>Thông tin tài khoản</span>
                <ShieldCheck className="w-4 h-4 opacity-70" />
              </div>
            )}
          </button>
        </div>

        {/* Teacher Bottom Info Card & Logout */}
        <div className="p-3.5 border-t border-white/10 bg-[#0c0e12]">
          <div
            className={`flex items-center ${
              effectiveCollapsed ? 'justify-center' : 'justify-between'
            } gap-2`}
          >
            {!effectiveCollapsed && (
              <div className="flex items-center gap-2.5 overflow-hidden">
                <AvatarImage
                  src={user.avatarUrl}
                  alt={user.hoVaTen}
                  className="w-9 h-9 rounded-xl object-cover border border-white/20 shrink-0"
                  fallback={
                    <div className="w-9 h-9 rounded-xl bg-[#1e4e8c] flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {user.hoVaTen ? user.hoVaTen.charAt(0).toUpperCase() : 'G'}
                    </div>
                  }
                />
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-bold text-white truncate">
                    {user.hoVaTen || user.tenDangNhap}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium truncate">
                    Giáo viên đào tạo #{user.maNguoiDung}
                  </span>
                </div>
              </div>
            )}

            <button
              onClick={logout}
              title="Đăng xuất"
              className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/15 transition-colors cursor-pointer"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. KHU VỰC NỘI DUNG CHÍNH */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 min-h-screen min-w-0 ml-0 ${
          isCollapsed ? 'lg:ml-20' : 'lg:ml-72'
        }`}
      >
        {/* TOP HEADER DÀNH CHO GIÁO VIÊN */}
        <header className="h-16 sm:h-20 bg-white border-b border-[#e2e5ec] px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Mở menu giáo viên"
              className="lg:hidden p-2 rounded-xl bg-[#f5f6f8] hover:bg-slate-200/70 text-slate-700 border border-[#e2e5ec] transition-colors cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <h2 className="text-sm sm:text-lg font-heading font-extrabold text-slate-900 flex items-center gap-2 truncate">
                <span className="truncate">Cổng Quản Lý Giảng Dạy Lái Xe</span>
                <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#eef4fc] text-[#1e4e8c] border border-[#c7daf4] shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1e4e8c]"></span>
                  Vai trò: Giáo viên
                </span>
              </h2>
              <p className="text-xs text-slate-500 font-medium hidden sm:block truncate">
                Hệ thống theo dõi tiến độ đào tạo lý thuyết và thực hành chuẩn Sở GTVT
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Quick Profile Pill */}
            <div
              onClick={() => navigate('/gv/taikhoan')}
              className="flex items-center gap-2.5 p-1 sm:p-1.5 sm:pr-3 rounded-2xl hover:bg-[#f5f6f8] border border-transparent hover:border-[#e2e5ec] cursor-pointer transition-all"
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
              className="p-2 sm:p-2.5 rounded-xl border border-[#e2e5ec] text-slate-600 hover:text-[#1e4e8c] hover:bg-[#eef4fc] hover:border-[#c7daf4] transition-all cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
            </button>

            {/* Đăng xuất */}
            <button
              onClick={logout}
              title="Đăng xuất"
              className="p-2 sm:p-2.5 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* CONTAINER CHÍNH */}
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Suspense fallback={<PageLoadingFallback />}>
            <Outlet />
          </Suspense>
        </main>

        {/* FOOTER BẢN QUYỀN */}
        <footer className="py-3.5 px-4 sm:py-4 sm:px-8 border-t border-[#e2e5ec] bg-white text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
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
