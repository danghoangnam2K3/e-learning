import { getMediaUrl } from '../services/api';
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  GraduationCap,
  UserCheck,
  BookOpen,
  Zap,
  FileBarChart,
  User,
  ChevronDown,
  Menu,
  Car,
  List,
  Video,
  FileText,
  Users,
  KeyRound,
  Info,
  LogOut,
  ShieldCheck,
  X,
} from 'lucide-react';

interface SidebarProps {
  activeTab?: string;
  activeSubTab?: string;
  onSelectMenu?: (tab: string, subTab?: string) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  onLogout?: () => void;
  onOpenChangePassword?: () => void;
  onOpenAccountInfo?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = (props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const auth = useAuth();

  const isCollapsed = props.isCollapsed ?? auth.isSidebarCollapsed;
  const isMobileMenuOpen = auth.isMobileMenuOpen;
  const closeMobileMenu = () => auth.setIsMobileMenuOpen(false);
  const effectiveCollapsed = isCollapsed && !isMobileMenuOpen;
  const onToggleCollapse = props.onToggleCollapse || (() => auth.setIsSidebarCollapsed(!auth.isSidebarCollapsed));
  const onLogout = () => {
    closeMobileMenu();
    (props.onLogout || auth.logout)();
  };
  const onOpenChangePassword = () => {
    closeMobileMenu();
    (props.onOpenChangePassword || (() => auth.setIsChangePassModalOpen(true)))();
  };
  const onOpenAccountInfo = () => {
    closeMobileMenu();
    (props.onOpenAccountInfo || (() => auth.setIsAccountInfoModalOpen(true)))();
  };

  const pathname = location.pathname;

  // Active state matching URL paths
  const isDashboardActive = pathname === '/' || pathname === '/dashboard';
  const isStudentsActive = pathname === '/hocvien';
  const isTeachersActive = pathname === '/giaovien';
  const isCourseListActive = pathname === '/khoahoc';
  const isLessonsActive = pathname === '/baigiang';
  const isCoursesGroupActive = isCourseListActive || isLessonsActive;

  const isReport1Active = pathname === '/tudonghoa/baocao1';
  const isAssignActive = pathname === '/tudonghoa/phancong';
  const isAutomationGroupActive = isReport1Active || isAssignActive;

  const isCourseReportActive = pathname === '/baocao/khoahoc';
  const isStudentReportActive = pathname === '/baocao/hocvien';
  const isReportsGroupActive = isCourseReportActive || isStudentReportActive;

  const isAccountManagementActive = pathname === '/taikhoan/quanly';
  const isAccountGroupActive = isAccountManagementActive;

  // Accordion state
  const [openSubMenus, setOpenSubMenus] = useState<Record<string, boolean>>({
    courses: isCoursesGroupActive,
    automation: isAutomationGroupActive,
    reports: isReportsGroupActive,
    account: isAccountGroupActive,
  });

  useEffect(() => {
    if (isCoursesGroupActive) setOpenSubMenus((prev) => ({ ...prev, courses: true }));
    if (isAutomationGroupActive) setOpenSubMenus((prev) => ({ ...prev, automation: true }));
    if (isReportsGroupActive) setOpenSubMenus((prev) => ({ ...prev, reports: true }));
    if (isAccountGroupActive) setOpenSubMenus((prev) => ({ ...prev, account: true }));
    auth.setIsMobileMenuOpen(false);
  }, [pathname]);

  const toggleSubMenu = (menuKey: string) => {
    if (effectiveCollapsed) {
      onToggleCollapse();
    }
    setOpenSubMenus((prev) => ({
      ...prev,
      [menuKey]: !prev[menuKey],
    }));
  };

  const handleNav = (path: string, legacyTab?: string, legacySubTab?: string) => {
    if (props.onSelectMenu && legacyTab) {
      props.onSelectMenu(legacyTab, legacySubTab);
    }
    closeMobileMenu();
    navigate(path);
  };

  return (
    <>
      {/* Backdrop tối cho Mobile Drawer */}
      {isMobileMenuOpen && (
        <div
          onClick={closeMobileMenu}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px] z-40 lg:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-screen bg-[#111318] text-slate-300 border-r border-white/10 z-50 lg:z-40 transition-all duration-300 flex flex-col w-72 ${
          isCollapsed ? 'lg:w-20' : 'lg:w-72'
        } ${isMobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'} lg:translate-x-0`}
      >
        {/* 1. Header Sidebar: Logo */}
        <div className="h-16 sm:h-20 flex items-center justify-between px-4 border-b border-white/10 bg-[#0c0e12]">
          {!effectiveCollapsed && (
            <div
              onClick={() => handleNav('/', 'dashboard')}
              className="flex items-center gap-3 overflow-hidden cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-[#1e4e8c] flex items-center justify-center text-white shrink-0">
                <Car className="w-6 h-6 stroke-[2.2]" />
              </div>
              <div className="truncate">
                <h1 className="font-heading font-extrabold text-sm tracking-tight text-white uppercase leading-tight truncate">
                  ĐÀO TẠO LÁI XE
                </h1>
                <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">
                  Hệ thống Quản trị
                </span>
              </div>
            </div>
          )}

          {effectiveCollapsed && (
            <div
              onClick={() => handleNav('/', 'dashboard')}
              className="w-full flex justify-center cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-[#1e4e8c] flex items-center justify-center text-white">
                <Car className="w-6 h-6 stroke-[2.2]" />
              </div>
            </div>
          )}

          {/* Nút đóng Drawer trên Mobile */}
          <button
            onClick={closeMobileMenu}
            aria-label="Đóng menu"
            className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

      {/* 2. Danh mục Menu cuộn */}
      <div className="flex-1 overflow-y-auto py-5 px-3 space-y-1.5 scrollbar-thin">
        {/* --- MENU 1: DASHBOARD --- */}
        <div>
          <button
            onClick={() => handleNav('/', 'dashboard')}
            className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              isDashboardActive
                ? 'bg-[#1e4e8c] text-white font-semibold'
                : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
            }`}
            title="Dashboard Tổng quan"
          >
            <LayoutDashboard className="w-5 h-5 shrink-0" />
            {!effectiveCollapsed && <span>Dashboard</span>}
          </button>
        </div>

        {/* --- MENU 2: HỌC VIÊN --- */}
        <div>
          <button
            onClick={() => handleNav('/hocvien', 'students')}
            className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              isStudentsActive
                ? 'bg-[#1e4e8c] text-white font-semibold'
                : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
            }`}
            title="Danh sách toàn bộ học viên"
          >
            <GraduationCap className="w-5 h-5 shrink-0" />
            {!effectiveCollapsed && <span>Học viên</span>}
          </button>
        </div>

        {/* --- MENU 3: GIÁO VIÊN --- */}
        <div>
          <button
            onClick={() => handleNav('/giaovien', 'teachers')}
            className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              isTeachersActive
                ? 'bg-[#1e4e8c] text-white font-semibold'
                : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
            }`}
            title="Danh sách toàn bộ giáo viên"
          >
            <UserCheck className="w-5 h-5 shrink-0" />
            {!effectiveCollapsed && <span>Giáo viên</span>}
          </button>
        </div>

        {/* --- MENU 4: KHÓA HỌC (Accordion) --- */}
        <div className="space-y-1">
          <button
            onClick={() => toggleSubMenu('courses')}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              isCoursesGroupActive
                ? 'bg-white/[0.08] text-white font-semibold'
                : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
            }`}
            title="Khóa học & Bài giảng"
          >
            <div className="flex items-center gap-3.5">
              <BookOpen className="w-5 h-5 shrink-0" />
              {!effectiveCollapsed && <span>Khóa học</span>}
            </div>
            {!effectiveCollapsed && (
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  openSubMenus.courses ? 'rotate-180' : ''
                }`}
              />
            )}
          </button>

          {!effectiveCollapsed && openSubMenus.courses && (
            <div className="pl-6 pr-1 py-1 space-y-1 bg-white/[0.03] rounded-xl border border-white/[0.06]">
              <button
                onClick={() => handleNav('/khoahoc', 'courses', 'course-list')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isCourseListActive
                    ? 'text-white font-semibold bg-[#1e4e8c]'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Danh sách khóa học</span>
              </button>
              <button
                onClick={() => handleNav('/baigiang', 'courses', 'lessons')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isLessonsActive
                    ? 'text-white font-semibold bg-[#1e4e8c]'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                <span>Bài giảng</span>
              </button>
            </div>
          )}
        </div>

        {/* --- MENU 5: TỰ ĐỘNG HÓA (Accordion) --- */}
        <div className="space-y-1">
          <button
            onClick={() => toggleSubMenu('automation')}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              isAutomationGroupActive
                ? 'bg-white/[0.08] text-white font-semibold'
                : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
            }`}
            title="Tự động hóa dữ liệu XML / Excel"
          >
            <div className="flex items-center gap-3.5">
              <Zap className="w-5 h-5 shrink-0 text-blue-400" />
              {!effectiveCollapsed && <span>Tự động hóa</span>}
            </div>
            {!effectiveCollapsed && (
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  openSubMenus.automation ? 'rotate-180' : ''
                }`}
              />
            )}
          </button>

          {!effectiveCollapsed && openSubMenus.automation && (
            <div className="pl-6 pr-1 py-1 space-y-1 bg-white/[0.03] rounded-xl border border-white/[0.06]">
              <button
                onClick={() => handleNav('/tudonghoa/baocao1', 'automation', 'report1')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isReport1Active
                    ? 'text-white font-semibold bg-[#1e4e8c]'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Báo cáo 1 (.XML)</span>
              </button>
              <button
                onClick={() => handleNav('/tudonghoa/phancong', 'automation', 'assign')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isAssignActive
                    ? 'text-white font-semibold bg-[#1e4e8c]'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Phân công (Excel)</span>
              </button>
            </div>
          )}
        </div>

        {/* --- MENU 6: BÁO CÁO (Accordion) --- */}
        <div className="space-y-1">
          <button
            onClick={() => toggleSubMenu('reports')}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              isReportsGroupActive
                ? 'bg-white/[0.08] text-white font-semibold'
                : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
            }`}
            title="Báo cáo & Thống kê"
          >
            <div className="flex items-center gap-3.5">
              <FileBarChart className="w-5 h-5 shrink-0" />
              {!effectiveCollapsed && <span>Báo cáo</span>}
            </div>
            {!effectiveCollapsed && (
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  openSubMenus.reports ? 'rotate-180' : ''
                }`}
              />
            )}
          </button>

          {!effectiveCollapsed && openSubMenus.reports && (
            <div className="pl-6 pr-1 py-1 space-y-1 bg-white/[0.03] rounded-xl border border-white/[0.06]">
              <button
                onClick={() => handleNav('/baocao/khoahoc', 'reports', 'course-report')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isCourseReportActive
                    ? 'text-white font-semibold bg-[#1e4e8c]'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Chi tiết từng khóa học</span>
              </button>
              <button
                onClick={() => handleNav('/baocao/hocvien', 'reports', 'student-report')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isStudentReportActive
                    ? 'text-white font-semibold bg-[#1e4e8c]'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Chi tiết từng học viên</span>
              </button>
            </div>
          )}
        </div>

        {/* --- MENU 7: TÀI KHOẢN (Accordion) --- */}
        <div className="space-y-1 pt-3 border-t border-white/10">
          <button
            onClick={() => toggleSubMenu('account')}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              isAccountGroupActive || openSubMenus.account
                ? 'bg-white/[0.08] text-white font-semibold'
                : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
            }`}
            title="Tài khoản cá nhân & Quản trị"
          >
            <div className="flex items-center gap-3.5">
              <User className="w-5 h-5 shrink-0" />
              {!effectiveCollapsed && <span>Tài khoản</span>}
            </div>
            {!effectiveCollapsed && (
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  openSubMenus.account ? 'rotate-180' : ''
                }`}
              />
            )}
          </button>

          {!effectiveCollapsed && openSubMenus.account && (
            <div className="pl-6 pr-1 py-1 space-y-1 bg-white/[0.03] rounded-xl border border-white/[0.06]">
              <button
                onClick={() => handleNav('/taikhoan/quanly', 'users', 'user-list')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isAccountManagementActive
                    ? 'text-white font-semibold bg-[#1e4e8c]'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Quản lý tài khoản</span>
              </button>
              <button
                onClick={onOpenAccountInfo}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <Info className="w-3.5 h-3.5" />
                <span>Thông tin tài khoản</span>
              </button>
              <button
                onClick={onOpenChangePassword}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Đổi mật khẩu</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 3. Footer Sidebar: Nút Đăng xuất */}
      <div className="p-3 border-t border-white/10 bg-[#0c0e12]">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500/15 hover:text-red-300 transition-colors cursor-pointer"
          title="Đăng xuất khỏi hệ thống"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!effectiveCollapsed && <span>Đăng xuất</span>}
        </button>
      </div>
    </aside>
    </>
  );
};
