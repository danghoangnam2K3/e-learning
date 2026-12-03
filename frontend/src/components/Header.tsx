import { AvatarImage } from './AvatarImage';
import { getMediaUrl } from '../services/api';
import React, { useState, useRef, useEffect } from 'react';
import { AuthUser } from '../types';
import {
  Menu,
  Search,
  User,
  KeyRound,
  LogOut,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  user?: AuthUser;
  isSidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  onOpenChangePassword?: () => void;
  onOpenAccountInfo?: () => void;
  onLogout?: () => void;
  searchTerm?: string;
  onSearchChange?: (term: string) => void;
}

export const Header: React.FC<HeaderProps> = (props) => {
  const auth = useAuth();

  const user = props.user || auth.user;
  const isSidebarCollapsed = props.isSidebarCollapsed ?? auth.isSidebarCollapsed;
  const onToggleSidebar =
    props.onToggleSidebar ||
    (() => {
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        auth.setIsMobileMenuOpen((prev) => !prev);
      } else {
        auth.setIsSidebarCollapsed((prev) => !prev);
      }
    });
  const onOpenChangePassword = props.onOpenChangePassword || (() => auth.setIsChangePassModalOpen(true));
  const onOpenAccountInfo = props.onOpenAccountInfo || (() => auth.setIsAccountInfoModalOpen(true));
  const onLogout = props.onLogout || auth.logout;
  const searchTerm = props.searchTerm;
  const onSearchChange = props.onSearchChange;

  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-16 sm:h-20 bg-white border-b border-[#e2e5ec] px-3.5 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-30">
      {/* 1. Left: Hamburger Toggle & Global Search Bar */}
      <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0 max-w-xl">
        <button
          onClick={onToggleSidebar}
          title={isSidebarCollapsed ? 'Mở rộng Sidebar' : 'Thu gọn Sidebar'}
          aria-label="Mở hoặc đóng thanh điều hướng"
          className="p-2 sm:p-2.5 rounded-xl bg-[#f5f6f8] hover:bg-slate-200/70 text-slate-700 border border-[#e2e5ec] transition-colors cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Compact Title on Mobile */}
        <div className="sm:hidden min-w-0">
          <div className="font-heading font-extrabold text-sm text-slate-900 truncate">
            ĐÀO TẠO LÁI XE
          </div>
          <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider truncate">
            Quản trị hệ thống
          </div>
        </div>

        {/* Global Search Input */}
        <div className="relative w-full max-w-md hidden sm:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm kiếm học viên, khóa học, giáo viên . . ."
            value={searchTerm || ''}
            onChange={(e) => onSearchChange?.(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#f5f6f8] border border-[#e2e5ec] rounded-full text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#1e4e8c] focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* 2. Right: Action Bar (User Profile) */}
      <div className="flex items-center gap-3">
        {/* User Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-[#f5f6f8] transition-colors cursor-pointer text-left"
          >
            <AvatarImage
              src={user?.avatarUrl}
              alt={user?.hoVaTen}
              className="w-10 h-10 rounded-full object-cover border border-[#c7daf4]"
              fallback={
                <div className="w-10 h-10 rounded-full bg-[#1e4e8c] flex items-center justify-center text-white font-bold text-sm">
                  {user?.hoVaTen ? user.hoVaTen.charAt(0).toUpperCase() : 'A'}
                </div>
              }
            />
            <div className="hidden md:block">
              <div className="font-bold text-xs text-slate-900 leading-tight">
                {user?.hoVaTen || user?.tenDangNhap || 'Tài khoản'}
              </div>
              <div className="text-[10px] font-semibold text-[#1e4e8c] uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                <span>{user?.tenVaiTro || user?.maVaiTro || 'Quản trị viên'}</span>
              </div>
            </div>
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-3 w-56 bg-white border border-[#e2e5ec] rounded-2xl shadow-lg py-2 z-50 text-xs">
              <div className="px-4 py-3 border-b border-slate-100 bg-[#f8f9fb]">
                <p className="font-bold text-slate-900">{user?.hoVaTen || user?.tenDangNhap}</p>
                <p className="text-[11px] text-slate-500 truncate">{user?.email || user?.tenDangNhap}</p>
              </div>

              <div className="py-1">
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    onOpenAccountInfo();
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-slate-700 hover:bg-[#f5f6f8] transition-colors cursor-pointer"
                >
                  <User className="w-4 h-4 text-slate-500" />
                  <span>Thông tin tài khoản</span>
                </button>

                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    onOpenChangePassword();
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-slate-700 hover:bg-[#f5f6f8] transition-colors cursor-pointer"
                >
                  <KeyRound className="w-4 h-4 text-slate-500" />
                  <span>Đổi mật khẩu</span>
                </button>
              </div>

              <div className="pt-1 border-t border-slate-100">
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-red-700 hover:bg-red-50 font-semibold transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Đăng xuất</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
