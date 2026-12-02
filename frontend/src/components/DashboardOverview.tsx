import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { DashboardStatsResponse } from '../types';
import {
  GraduationCap,
  UserCheck,
  Building,
  Award,
  CheckCircle2,
  Clock,
  ChevronRight,
  TrendingUp,
  FileCheck,
  Bell,
  Activity,
} from 'lucide-react';

const ACTION_LABELS: Record<string, { title: string; color: string }> = {
  TIEP_NHAN_BAO_CAO_1: { title: 'Tiếp nhận Báo cáo 1 XML', color: 'bg-[#eef4fc] text-[#1e4e8c]' },
  PHAN_CONG_GIAO_VIEN_EXCEL: { title: 'Phân công giáo viên Excel', color: 'bg-[#eef4fc] text-[#1e4e8c]' },
  DU_DIEU_KIEN_THI: { title: 'Học viên đạt Đủ điều kiện thi', color: 'bg-emerald-50 text-emerald-700' },
  THEM_NGUOI_DUNG: { title: 'Tạo tài khoản mới', color: 'bg-slate-100 text-slate-700' },
  XOA_NGUOI_DUNG: { title: 'Xóa mềm tài khoản', color: 'bg-red-50 text-red-700' },
  XOA_LOP_HOC: { title: 'Xóa mềm lớp học', color: 'bg-red-50 text-red-700' },
  KHOA_TAI_KHOAN: { title: 'Tạm khóa tài khoản', color: 'bg-slate-100 text-slate-700' },
  MO_KHOA_TAI_KHOAN: { title: 'Mở khóa tài khoản', color: 'bg-emerald-50 text-emerald-700' },
};

export const DashboardOverview: React.FC<{ onNavigate: (tab: string, subTab?: string) => void }> = ({
  onNavigate,
}) => {
  const [data, setData] = useState<DashboardStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await api.getDashboardStats();
        if (active) setData(res);
      } catch (err) {
        console.error('Lỗi khi tải thống kê Dashboard:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchData();
    return () => {
      active = false;
    };
  }, []);

  const kpis = data?.kpis || {
    totalStudents: 0,
    activeStudents: 0,
    totalTeachers: 0,
    activeTeachers: 0,
    totalClasses: 0,
    totalEnrolled: 0,
    completedStudents: 0,
    incompleteStudents: 0,
    completionRate: 0,
    totalStudySecAll: 0,
    totalStudyHoursAll: 0,
    courseRanks: [],
  };

  const monthlyTrend = data?.monthlyTrend || [];
  const recentActivities = data?.recentActivities || [];

  // Tính tọa độ SVG động từ dữ liệu thật 6 tháng gần nhất
  const maxHours = Math.max(1, ...monthlyTrend.map((m) => m.totalHours));
  const maxCompletions = Math.max(1, ...monthlyTrend.map((m) => m.completedLessons));
  const chartLeft = 60;
  const chartRight = 660;
  const chartTop = 35;
  const chartBottom = 195;
  const chartHeight = chartBottom - chartTop;

  const pointsHours = monthlyTrend.map((item, idx) => {
    const x =
      monthlyTrend.length > 1
        ? chartLeft + (idx * (chartRight - chartLeft)) / (monthlyTrend.length - 1)
        : (chartLeft + chartRight) / 2;
    const y = chartBottom - (item.totalHours / maxHours) * chartHeight;
    return { x, y, ...item };
  });

  const pointsCompletions = monthlyTrend.map((item, idx) => {
    const x =
      monthlyTrend.length > 1
        ? chartLeft + (idx * (chartRight - chartLeft)) / (monthlyTrend.length - 1)
        : (chartLeft + chartRight) / 2;
    const y = chartBottom - (item.completedLessons / maxCompletions) * chartHeight;
    return { x, y, ...item };
  });

  const hoursLinePath = pointsHours
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const hoursAreaPath =
    pointsHours.length > 0
      ? `${hoursLinePath} L ${pointsHours[pointsHours.length - 1].x.toFixed(1)} ${chartBottom} L ${pointsHours[0].x.toFixed(1)} ${chartBottom} Z`
      : '';

  const compLinePath = pointsCompletions
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const activeTeacherRate =
    kpis.totalTeachers > 0 ? Math.round((kpis.activeTeachers / kpis.totalTeachers) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* 1. Breadcrumbs Area */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-xl font-black font-heading tracking-tight text-slate-800 uppercase">
            Bảng Điều Khiển Tổng Quan
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Số liệu thời gian thực từ Cơ sở dữ liệu Hệ thống Quản lý &amp; LMS Đào tạo Lái xe
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 bg-white px-3.5 py-1.5 rounded-xl border border-[#e2e5ec]">
          <span>Trang chủ</span>
          <span>/</span>
          <span className="text-[#1e4e8c] font-bold">Admin Dashboard</span>
        </div>
      </div>

      {/* 2. TOP 4 KPI SUMMARY CARDS (100% Real Data from DB) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* CARD 1: TỔNG HỌC VIÊN */}
        <div
          onClick={() => onNavigate('students')}
          className="akkhor-card p-5 cursor-pointer flex items-center justify-between group hover:border-[#c7daf4]"
        >
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Tổng Học viên
            </span>
            <div className="text-2xl font-extrabold font-heading text-slate-900">
              {loading ? '...' : kpis.totalStudents.toLocaleString('vi-VN')}
            </div>
            <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{kpis.activeStudents} đang hoạt động</span>
            </div>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-[#eef4fc] text-[#1e4e8c] border border-[#dce8f8] flex items-center justify-center transition-colors group-hover:bg-[#1e4e8c] group-hover:text-white">
            <GraduationCap className="w-7 h-7 stroke-[2]" />
          </div>
        </div>

        {/* CARD 2: GIÁO VIÊN */}
        <div
          onClick={() => onNavigate('teachers')}
          className="akkhor-card p-5 cursor-pointer flex items-center justify-between group hover:border-[#c7daf4]"
        >
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Giáo viên Đào tạo
            </span>
            <div className="text-2xl font-extrabold font-heading text-slate-900">
              {loading ? '...' : kpis.totalTeachers.toLocaleString('vi-VN')}
            </div>
            <div className="flex items-center gap-1 text-[11px] font-semibold text-[#1e4e8c]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{activeTeacherRate}% đang công tác</span>
            </div>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-[#eef4fc] text-[#1e4e8c] border border-[#dce8f8] flex items-center justify-center transition-colors group-hover:bg-[#1e4e8c] group-hover:text-white">
            <UserCheck className="w-7 h-7 stroke-[2]" />
          </div>
        </div>

        {/* CARD 3: SỐ LỚP ĐANG MỞ */}
        <div
          onClick={() => onNavigate('courses', 'course-list')}
          className="akkhor-card p-5 cursor-pointer flex items-center justify-between group hover:border-[#c7daf4]"
        >
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Số Lớp đang mở
            </span>
            <div className="text-2xl font-extrabold font-heading text-slate-900">
              {loading ? '...' : kpis.totalClasses.toLocaleString('vi-VN')}
            </div>
            <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
              <Clock className="w-3.5 h-3.5 text-[#1e4e8c]" />
              <span>
                {kpis.courseRanks.length > 0
                  ? `Hạng ${kpis.courseRanks.join(', ')}`
                  : 'Chưa cấu hình hạng'}
              </span>
            </div>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-[#eef4fc] text-[#1e4e8c] border border-[#dce8f8] flex items-center justify-center transition-colors group-hover:bg-[#1e4e8c] group-hover:text-white">
            <Building className="w-7 h-7 stroke-[2]" />
          </div>
        </div>

        {/* CARD 4: TỶ LỆ HOÀN THÀNH */}
        <div
          onClick={() => onNavigate('reports', 'course-report')}
          className="akkhor-card p-5 cursor-pointer flex items-center justify-between group hover:border-[#c7daf4]"
        >
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Tỷ lệ Đủ điều kiện
            </span>
            <div className="text-2xl font-extrabold font-heading text-slate-900">
              {loading ? '...' : `${kpis.completionRate}%`}
            </div>
            <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
              <Award className="w-3.5 h-3.5 text-emerald-700" />
              <span>
                Tổng {kpis.totalStudyHoursAll.toLocaleString('vi-VN')} giờ học tích lũy
              </span>
            </div>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-[#eef4fc] text-[#1e4e8c] border border-[#dce8f8] flex items-center justify-center transition-colors group-hover:bg-[#1e4e8c] group-hover:text-white">
            <Award className="w-7 h-7 stroke-[2]" />
          </div>
        </div>
      </div>

      {/* 3. CHARTS SECTION (100% REAL DATA) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* BIỂU ĐỒ 1: TIẾN ĐỘ HỌC TẬP 6 THÁNG GẦN NHẤT */}
        <div className="lg:col-span-8 akkhor-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#1e4e8c]" />
                <span>Biểu đồ Tiến độ Học tập Lý thuyết (6 tháng gần nhất)</span>
              </h3>
              <p className="text-xs text-slate-500">
                Tổng hợp thời lượng học thực tế (giờ) và lượt hoàn thành bài giảng từ CSDL
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-[#f5f6f8] border border-[#e2e5ec] px-3 py-1.5 rounded-lg">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1e4e8c]"></span> Giờ học tích lũy
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-[#f5f6f8] border border-[#e2e5ec] px-3 py-1.5 rounded-lg">
                <span className="w-2.5 h-2.5 rounded-full bg-[#64748b]"></span> Lượt hoàn thành bài
              </span>
            </div>
          </div>

          <div className="h-64 w-full pt-2">
            {loading ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                Đang tải dữ liệu biểu đồ...
              </div>
            ) : (
              <svg viewBox="0 0 700 235" className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="cobaltGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1e4e8c" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#1e4e8c" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                  const y = chartBottom - ratio * chartHeight;
                  const val = Math.round(maxHours * ratio * 10) / 10;
                  return (
                    <g key={idx}>
                      <line x1="45" y1={y} x2="680" y2={y} stroke="#eef0f5" strokeWidth="1" />
                      <text x="5" y={y + 4} fontSize="10" fill="#7c8596">
                        {val}h
                      </text>
                    </g>
                  );
                })}

                {hoursAreaPath && <path d={hoursAreaPath} fill="url(#cobaltGrad)" />}
                {hoursLinePath && (
                  <path
                    d={hoursLinePath}
                    fill="none"
                    stroke="#1e4e8c"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {compLinePath && (
                  <path
                    d={compLinePath}
                    fill="none"
                    stroke="#64748b"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {pointsHours.map((p, idx) => (
                  <g key={`h-${idx}`}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="4.5"
                      fill="#ffffff"
                      stroke="#1e4e8c"
                      strokeWidth="2.5"
                    >
                      <title>{`${p.label}/${p.year}: ${p.totalHours} giờ (${p.totalSeconds}s)`}</title>
                    </circle>
                    {p.totalHours > 0 && (
                      <text
                        x={p.x}
                        y={p.y - 10}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill="#1e4e8c"
                      >
                        {p.totalHours}h
                      </text>
                    )}
                    <text
                      x={p.x}
                      y="218"
                      textAnchor="middle"
                      fontSize="11"
                      fill={idx === pointsHours.length - 1 ? '#111827' : '#64748b'}
                      fontWeight={idx === pointsHours.length - 1 ? '700' : '600'}
                    >
                      {p.label}
                    </text>
                  </g>
                ))}

                {pointsCompletions.map((p, idx) => (
                  <circle
                    key={`c-${idx}`}
                    cx={p.x}
                    cy={p.y}
                    r="3.5"
                    fill="#64748b"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  >
                    <title>{`${p.label}/${p.year}: ${p.completedLessons} bài hoàn thành`}</title>
                  </circle>
                ))}
              </svg>
            )}
          </div>
        </div>

        {/* BIỂU ĐỒ 2: TỈ LỆ HOÀN THÀNH & CHƯA HOÀN THÀNH KHÓA HỌC */}
        <div className="lg:col-span-4 akkhor-card p-6 flex flex-col justify-between">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 font-heading">
              Tỷ lệ Đủ điều kiện Dự thi
            </h3>
            <p className="text-xs text-slate-500">Theo trạng thái thực tế trong HocVienLopHoc</p>
          </div>

          <div className="relative flex items-center justify-center my-4">
            <svg viewBox="0 0 160 160" className="w-44 h-44 -rotate-90">
              <circle
                cx="80"
                cy="80"
                r="60"
                fill="none"
                stroke="#e5e9f0"
                strokeWidth="16"
              />
              <circle
                cx="80"
                cy="80"
                r="60"
                fill="none"
                stroke="#15803d"
                strokeWidth="16"
                strokeDasharray={`${(kpis.completionRate / 100) * 377} 377`}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-extrabold font-heading text-slate-900">
                {loading ? '...' : `${kpis.completionRate}%`}
              </span>
              <span className="text-[10px] uppercase font-bold text-slate-500">
                Đủ điều kiện
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
            <div className="flex items-center justify-between p-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-100">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-700"></span>
                <span className="font-semibold">Đã hoàn thành (Đủ ĐK)</span>
              </div>
              <span className="font-bold">{kpis.completedStudents} HV</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-xl bg-[#f5f6f8] text-slate-700 border border-[#e2e5ec]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
                <span className="font-semibold">Đang đào tạo / Chưa đạt</span>
              </div>
              <span className="font-bold">{kpis.incompleteStudents} HV</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. NHẬT KÝ HOẠT ĐỘNG HỆ THỐNG THẬT (TỪ NhatKyHeThong) & LỐI TẮT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 akkhor-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#1e4e8c]" />
              <span>Nhật ký Hoạt động Hệ thống gần nhất</span>
            </h3>
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
              <Activity className="w-3.5 h-3.5" /> Dữ liệu thực từ NhatKyHeThong
            </span>
          </div>

          <div className="space-y-2.5">
            {loading ? (
              <div className="py-8 text-center text-xs text-slate-400">Đang tải nhật ký...</div>
            ) : recentActivities.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                Chưa có hoạt động hệ thống nào được ghi nhận.
              </div>
            ) : (
              recentActivities.map((act) => {
                const meta = ACTION_LABELS[act.HanhDong] || {
                  title: act.HanhDong,
                  color: 'bg-slate-100 text-slate-700',
                };
                const d = act.NgayTao ? new Date(act.NgayTao) : null;
                return (
                  <div
                    key={act.MaNhatKy}
                    className="p-3.5 rounded-xl border border-[#eef0f5] hover:border-[#c7daf4] transition-colors flex items-start gap-3.5"
                  >
                    <div className={`px-2.5 py-1.5 rounded-xl font-bold text-[10px] shrink-0 text-center ${meta.color}`}>
                      <div>{d ? String(d.getDate()).padStart(2, '0') : '--'}</div>
                      <div className="uppercase">T{d ? d.getMonth() + 1 : '--'}</div>
                    </div>
                    <div className="space-y-0.5 flex-1 min-w-0">
                      <h4 className="font-bold text-xs text-slate-900">{meta.title}</h4>
                      <p className="text-xs text-slate-600 truncate" title={act.ChiTiet}>
                        {act.ChiTiet || `${act.HanhDong} trên ${act.DoiTuong}`}
                      </p>
                      <div className="text-[10px] text-slate-400 font-medium">
                        Thực hiện bởi {act.NguoiThucHien} •{' '}
                        {d ? d.toLocaleString('vi-VN') : ''}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Quick Actions Shortcuts */}
        <div className="lg:col-span-4 akkhor-card p-6 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 font-heading">Thao Tác Nhanh</h3>
            <p className="text-xs text-slate-500">Các lối tắt quản trị thường dùng</p>
          </div>

          <div className="space-y-2.5">
            <button
              onClick={() => onNavigate('automation', 'report1')}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-[#f8f9fb] hover:bg-[#eef4fc] hover:text-[#1e4e8c] border border-[#e2e5ec] hover:border-[#c7daf4] transition-colors cursor-pointer text-left text-xs font-bold text-slate-700"
            >
              <div className="flex items-center gap-3">
                <FileCheck className="w-4 h-4 text-[#1e4e8c]" />
                <span>Nạp file .XML (Tạo khóa &amp; tài khoản)</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigate('automation', 'assign')}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-[#f8f9fb] hover:bg-[#eef4fc] hover:text-[#1e4e8c] border border-[#e2e5ec] hover:border-[#c7daf4] transition-colors cursor-pointer text-left text-xs font-bold text-slate-700"
            >
              <div className="flex items-center gap-3">
                <UserCheck className="w-4 h-4 text-[#1e4e8c]" />
                <span>Phân công Giáo viên qua Excel</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigate('reports', 'student-report')}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-[#f8f9fb] hover:bg-[#eef4fc] hover:text-[#1e4e8c] border border-[#e2e5ec] hover:border-[#c7daf4] transition-colors cursor-pointer text-left text-xs font-bold text-slate-700"
            >
              <div className="flex items-center gap-3">
                <GraduationCap className="w-4 h-4 text-[#1e4e8c]" />
                <span>Kiểm tra Điều kiện Xét Tốt nghiệp</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
