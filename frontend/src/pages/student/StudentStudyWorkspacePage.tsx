import { formatVideoEmbedUrl } from '../../utils/videoHelper';
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { StudentCurriculumResponse, StudentLessonItem } from '../../types';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Clock,
  CheckCircle2,
  FileText,
  Download,
  AlertCircle,
  Sparkles,
  Award,
  Video,
  List,
  RefreshCw,
} from 'lucide-react';

export const StudentStudyWorkspacePage: React.FC = () => {
  const { classId, lessonId } = useParams<{ classId: string; lessonId: string }>();
  const navigate = useNavigate();

  const [curriculum, setCurriculum] = useState<StudentCurriculumResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Video & Heartbeat states
  const [isPlaying, setIsPlaying] = useState(false);
  const [isTabActive, setIsTabActive] = useState<boolean>(
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true
  );
  const [studySeconds, setStudySeconds] = useState(0);
  const [chapterExtraSeconds, setChapterExtraSeconds] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isChapterPassed, setIsChapterPassed] = useState(false);
  const [isHeartbeatSyncing, setIsHeartbeatSyncing] = useState(false);
  const [heartbeatNotice, setHeartbeatNotice] = useState<string | null>(null);

  const heartbeatTimerRef = useRef<any>(null);
  const localTimerRef = useRef<any>(null);
  const pendingSecondsRef = useRef<number>(0);
  const videoElRef = useRef<HTMLVideoElement | null>(null);

  // Load Curriculum
  const loadCurriculum = async () => {
    if (!classId) return;
    try {
      setLoading(true);
      setError(null);
      const res = await api.getCourseCurriculum(Number(classId));
      setCurriculum(res);
    } catch (err: any) {
      console.error('Error loading curriculum for study workspace:', err);
      setError(err.message || 'Không thể tải đề cương bài giảng.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCurriculum();
  }, [classId]);

  // Find Current Lesson, Chapter, and Next/Prev Lessons
  const allLessons: StudentLessonItem[] = [];
  curriculum?.danhSachChuong.forEach((c) => {
    c.danhSachBaiHoc.forEach((l) => allLessons.push(l));
  });

  const currentLessonIndex = allLessons.findIndex(
    (l) => l.maBaiGiang === Number(lessonId)
  );
  const currentLesson = currentLessonIndex !== -1 ? allLessons[currentLessonIndex] : null;
  const prevLesson = currentLessonIndex > 0 ? allLessons[currentLessonIndex - 1] : null;
  const nextLesson =
    currentLessonIndex !== -1 && currentLessonIndex < allLessons.length - 1
      ? allLessons[currentLessonIndex + 1]
      : null;

  const currentChapter = curriculum?.danhSachChuong.find(
    (c) => c.maChuong === currentLesson?.maChuong
  );

  // Kiểm tra loại media của bài giảng hiện tại
  const currentEmbedUrl = currentLesson?.duongDanVideo?.trim()
    ? formatVideoEmbedUrl(currentLesson.duongDanVideo)
    : '';
  const isDirectHtml5Video = Boolean(currentEmbedUrl && currentEmbedUrl.match(/\.(mp4|webm|ogg)($|\?)/i));
  const isIframeVideo = Boolean(currentEmbedUrl && !isDirectHtml5Video);

  // Chống gian lận chuyển tab / mất tiêu điểm: tự động dừng đếm giờ khi rời tab hoặc ẩn cửa sổ
  useEffect(() => {
    const handleVisibilityChange = () => {
      const visible = document.visibilityState === 'visible';
      setIsTabActive(visible);
      if (!visible && videoElRef.current && !videoElRef.current.paused) {
        videoElRef.current.pause();
      }
    };
    const handleBlur = () => {
      // Nếu học viên click vào iframe video (YouTube/Drive), activeElement là IFRAME -> không xem là rời trang
      if (document.activeElement?.tagName === 'IFRAME') return;
      setIsTabActive(false);
    };
    const handleFocus = () => {
      setIsTabActive(document.visibilityState === 'visible');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  // Reset lesson state when lesson changes (KHÔNG tự bật đếm giờ nếu video HTML5 chưa được phát)
  useEffect(() => {
    if (currentLesson) {
      setStudySeconds(currentLesson.thoiGianHocGiay || 0);
      setChapterExtraSeconds(0);
      pendingSecondsRef.current = 0;
      setIsCompleted(currentLesson.daHoanThanh || false);
      setIsChapterPassed(!!currentChapter?.daDatChuong);
      setIsPlaying(!isDirectHtml5Video && !isIframeVideo);
    }
  }, [lessonId, currentLesson?.maBaiGiang, isDirectHtml5Video, isIframeVideo]);

  const isEffectivelyCounting = isPlaying && isTabActive;

  // Local second ticker (chỉ chạy khi đang học VÀ tab đang hiển thị)
  useEffect(() => {
    if (isEffectivelyCounting) {
      localTimerRef.current = setInterval(() => {
        setStudySeconds((prev) => prev + 1);
        setChapterExtraSeconds((prev) => prev + 1);
        pendingSecondsRef.current += 1;
      }, 1000);
    } else {
      if (localTimerRef.current) clearInterval(localTimerRef.current);
    }

    return () => {
      if (localTimerRef.current) clearInterval(localTimerRef.current);
    };
  }, [isEffectivelyCounting]);

  // 15-Second Heartbeat to Backend (giảm 3x tải CSDL, chỉ gửi số giây thực tế tích lũy khi tab active)
  useEffect(() => {
    if (!isEffectivelyCounting || !currentLesson) return;

    heartbeatTimerRef.current = setInterval(async () => {
      const toSend = Math.min(Math.max(pendingSecondsRef.current, 0), 30);
      if (toSend <= 0) return;

      try {
        setIsHeartbeatSyncing(true);
        const res: any = await api.heartbeatProgress(currentLesson.maBaiGiang, toSend);
        pendingSecondsRef.current = Math.max(0, pendingSecondsRef.current - toSend);
        const payload = res?.data || res;
        if (payload) {
          if (payload.DaHoanThanh === 1 || payload.DaHoanThanh === true || payload.daHoanThanh) {
            setIsCompleted(true);
          }
          if (payload.ChuongDaDat === 1 || payload.ChuongDaDat === true) {
            setIsChapterPassed(true);
          }
          const credited = payload.soGiayGhiNhan ?? toSend;
          setHeartbeatNotice(`Đã lưu tiến độ học tập (+${credited} giây)`);
          setTimeout(() => setHeartbeatNotice(null), 3000);
        }
      } catch (err) {
        console.warn('Heartbeat progress sync warning:', err);
      } finally {
        setIsHeartbeatSyncing(false);
      }
    }, 15000);

    return () => {
      if (heartbeatTimerRef.current) clearInterval(heartbeatTimerRef.current);
    };
  }, [isEffectivelyCounting, currentLesson?.maBaiGiang]);

  const formatTime = (totalSec: number) => {
    const safe = Math.max(0, Math.floor(totalSec));
    const hrs = Math.floor(safe / 3600);
    const mins = Math.floor((safe % 3600) / 60);
    const secs = safe % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleManualSync = async () => {
    if (!currentLesson) return;
    const toSend = Math.min(Math.max(pendingSecondsRef.current, 1), 30);
    try {
      setIsHeartbeatSyncing(true);
      const res: any = await api.heartbeatProgress(currentLesson.maBaiGiang, toSend);
      pendingSecondsRef.current = 0;
      const payload = res?.data || res;
      if (payload?.DaHoanThanh === 1 || payload?.DaHoanThanh === true || payload?.daHoanThanh) {
        setIsCompleted(true);
      }
      if (payload?.ChuongDaDat === 1 || payload?.ChuongDaDat === true) {
        setIsChapterPassed(true);
      }
      setHeartbeatNotice('Đã đồng bộ thời gian học lên hệ thống!');
      setTimeout(() => setHeartbeatNotice(null), 3500);
      loadCurriculum();
    } catch (err: any) {
      alert('Không thể đồng bộ: ' + (err.message || 'Lỗi mạng'));
    } finally {
      setIsHeartbeatSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-3">
        <div className="w-10 h-10 border-4 border-[#1e4e8c]/15 border-t-[#1e4e8c] rounded-full animate-spin"></div>
        <span className="text-xs font-semibold text-slate-500">Đang khởi tạo không gian bài học...</span>
      </div>
    );
  }

  if (error || !curriculum || !currentLesson) {
    return (
      <div className="p-8 rounded-3xl bg-white border border-slate-200/80 shadow-sm max-w-lg mx-auto text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-800">Không tìm thấy bài giảng</h3>
        <p className="text-xs text-slate-500">
          Bài giảng không tồn tại hoặc đã được chuyển sang chương trình khác.
        </p>
        <button
          onClick={() => navigate(`/hoc/khoahoc/${classId}`)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1e4e8c] text-white font-bold text-xs hover:bg-[#163b6b] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về trang khóa học</span>
        </button>
      </div>
    );
  }

  const chapterStdSec =
    currentChapter?.tongThoiLuongChuanGiay && currentChapter.tongThoiLuongChuanGiay > 0
      ? currentChapter.tongThoiLuongChuanGiay
      : Math.round((currentChapter?.soGioChuan || 20) * 3600);
  const requiredPercent = currentChapter?.phanTramYeuCau || 80;
  const chapterRequiredSec =
    currentChapter?.nguongGiayYeuCau || Math.ceil((chapterStdSec * requiredPercent) / 100);
  const chapterStudySec = (currentChapter?.tongThoiGianHocGiay || 0) + chapterExtraSeconds;
  const progressPercent =
    chapterStdSec > 0 ? Math.min(100, Math.round((chapterStudySec / chapterStdSec) * 100)) : 0;

  return (
    <div className="space-y-4">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            onClick={() => navigate(`/hoc/khoahoc/${classId}`)}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors shrink-0 cursor-pointer"
            title="Quay lại chi tiết khóa học"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <span className="text-[10px] font-bold text-[#1e4e8c] uppercase tracking-wider block truncate">
              {curriculum.thongTinKhoaHoc.tenKhoaHoc} • {curriculum.thongTinLop.tenLopHoc}
            </span>
            <h2 className="text-sm sm:text-base font-heading font-black text-slate-900 truncate">
              {currentChapter?.tenChuong}
            </h2>
          </div>
        </div>

        {/* Sync & Heartbeat Indicator */}
        <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3 shrink-0">
          {heartbeatNotice && (
            <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 animate-fadeIn">
              {heartbeatNotice}
            </span>
          )}

          <button
            onClick={handleManualSync}
            disabled={isHeartbeatSyncing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold transition-all disabled:opacity-50 cursor-pointer ml-auto sm:ml-0"
            title="Đồng bộ thủ công"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isHeartbeatSyncing ? 'animate-spin' : ''}`} />
            <span>Lưu tiến độ</span>
          </button>
        </div>
      </div>

      {/* 2. Main Study Grid: Mobile shows Video first, Desktop shows Left Syllabus + Right Video */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* --- CỘT BÊN TRÁI (DESKTOP) / DƯỚI (MOBILE): ĐỀ CƯƠNG KHÓA HỌC --- */}
        <div className="order-2 lg:order-1 lg:col-span-4 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col max-h-[420px] lg:max-h-none lg:h-[750px]">
          <div className="p-4 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <List className="w-4 h-4 text-[#1e4e8c]" />
              <h3 className="text-xs font-heading font-black text-slate-800 uppercase tracking-wider">
                Đề cương khóa học
              </h3>
            </div>
            <span className="text-[11px] font-bold text-slate-500">
              {curriculum.tienDoTongHop.soBaiDaHoanThanh}/{allLessons.length} bài
            </span>
          </div>

          {/* Scrollable Lesson Tree */}
          <div className="flex-1 overflow-y-auto p-3 space-y-4 scrollbar-thin">
            {curriculum.danhSachChuong.map((ch) => (
              <div key={ch.maChuong} className="space-y-1.5">
                <div className="px-2 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Chương {ch.soThuTu}</span>
                  <span>{ch.tiLeHoanThanhChuong}%</span>
                </div>
                <div className="text-xs font-black text-slate-800 px-2 pb-1 truncate">
                  {ch.tenChuong}
                </div>

                <div className="space-y-1">
                  {ch.danhSachBaiHoc.map((l) => {
                    const isCurrent = l.maBaiGiang === currentLesson.maBaiGiang;
                    const isDone = l.trangThai === 'HOAN_THANH';

                    return (
                      <button
                        key={l.maBaiGiang}
                        onClick={() =>
                          navigate(`/hoc/khoahoc/${classId}/baihoc/${l.maBaiGiang}`)
                        }
                        className={`w-full text-left p-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-[#1e4e8c] text-white font-bold'
                            : isDone
                            ? 'bg-emerald-50/70 text-slate-700 hover:bg-emerald-50 border border-emerald-100'
                            : 'text-slate-600 hover:bg-slate-100/80'
                        }`}
                      >
                        <div className="shrink-0">
                          {isDone ? (
                            <CheckCircle2
                              className={`w-4 h-4 ${
                                isCurrent ? 'text-white' : 'text-emerald-600'
                              }`}
                            />
                          ) : (
                            <Play
                              className={`w-3.5 h-3.5 ${
                                isCurrent ? 'text-white' : 'text-slate-400'
                              }`}
                            />
                          )}
                        </div>

                        <span className="flex-1 truncate">{l.tenBaiGiang}</span>
                        <span
                          className={`text-[10px] shrink-0 font-medium font-mono ${
                            isCurrent ? 'text-blue-100' : isDone ? 'text-emerald-600' : 'text-slate-400'
                          }`}
                        >
                          {isDone ? 'Đã học' : l.thoiGianHocGiay > 0 ? formatTime(l.thoiGianHocGiay) : 'Chưa học'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* --- KHU VỰC CHÍNH: LESSON WORKSPACE & VIDEO PLAYER (HIỂN THỊ TRÊN CÙNG Ở MOBILE) --- */}
        <div className="order-1 lg:order-2 lg:col-span-8 space-y-4 sm:space-y-5">
          {/* Video Player Box */}
          <div className="bg-[#0b101c] rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-slate-800 flex flex-col">
            {/* Player Container */}
            <div className="relative aspect-video w-full bg-slate-950 flex items-center justify-center group overflow-hidden">
              {currentLesson.duongDanVideo && currentLesson.duongDanVideo.trim().length > 0 ? (
                (() => {
                  if (isDirectHtml5Video) {
                    return (
                      <video
                        ref={videoElRef}
                        src={currentEmbedUrl}
                        controls
                        playsInline
                        className="w-full h-full object-contain"
                        onPlay={() => setIsPlaying(true)}
                        onPause={() => setIsPlaying(false)}
                        onEnded={() => setIsPlaying(false)}
                      />
                    );
                  }
                  return (
                    <div className="relative w-full h-full">
                      <iframe
                        src={currentEmbedUrl}
                        title={currentLesson.tenBaiGiang}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      ></iframe>
                      {!isPlaying && (
                        <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 z-10 p-4 text-center">
                          <button
                            onClick={() => setIsPlaying(true)}
                            className="px-6 py-3 rounded-full bg-[#1e4e8c] hover:bg-[#163b6b] text-white font-bold text-xs flex items-center gap-2 cursor-pointer transition-all"
                          >
                            <Play className="w-4 h-4 fill-slate-950" />
                            <span>Bắt đầu học & Tính giờ bài giảng</span>
                          </button>
                          <p className="text-[11px] text-slate-300 max-w-sm">
                            Nhấn bắt đầu để mở khóa trình phát và ghi nhận thời gian học thực tế (tự tạm dừng nếu rời tab)
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })()
              ) : (
                /* Rich HTML5 Graphic Simulated Player */
                <div className="w-full h-full flex flex-col items-center justify-center p-4 sm:p-8 text-center bg-[#0f172a] relative">
                  <div className="relative z-10 space-y-2.5 sm:space-y-4 max-w-md">
                    <div className="w-12 h-12 sm:w-20 sm:h-20 rounded-full bg-white/10 border border-white/20 flex items-center justify-center mx-auto text-blue-300">
                      {isPlaying ? (
                        <Video className="w-6 h-6 sm:w-10 sm:h-10 animate-pulse text-blue-300" />
                      ) : (
                        <Play className="w-6 h-6 sm:w-10 sm:h-10 translate-x-0.5 text-blue-300" />
                      )}
                    </div>

                    <div>
                      <span className="text-[10px] sm:text-[11px] font-bold text-blue-300 uppercase tracking-widest block mb-1">
                        Video Bài Giảng Lý Thuyết Sát Hạch
                      </span>
                      <h3 className="text-sm sm:text-lg font-heading font-black text-white leading-snug line-clamp-2">
                        {currentLesson.tenBaiGiang}
                      </h3>
                      <p className="text-[11px] sm:text-xs text-slate-400 mt-1 hidden sm:block">
                        Hệ thống đang tích lũy thời gian học trực tuyến theo chuẩn đào tạo
                      </p>
                    </div>

                    <div className="flex items-center justify-center gap-3 pt-1 sm:pt-2">
                      <button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="px-4 py-2 sm:px-6 sm:py-2.5 rounded-full bg-[#1e4e8c] text-white font-bold text-xs hover:bg-[#163b6b] transition-all flex items-center gap-2 cursor-pointer"
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="w-4 h-4 fill-slate-950" />
                            <span>Tạm dừng video</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 fill-white" />
                            <span>Tiếp tục học</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Status Badge in Top-Right */}
              <div className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 z-20">
                <span
                  className={`px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[11px] sm:text-xs font-bold inline-flex items-center gap-1.5 shadow-sm ${
                    isCompleted
                      ? 'bg-emerald-600 text-white'
                      : isPlaying
                      ? 'bg-[#1e4e8c] text-white'
                      : 'bg-slate-800 text-slate-200 border border-slate-700'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isCompleted ? 'bg-white' : isEffectivelyCounting ? 'bg-blue-200 animate-ping' : 'bg-slate-400'
                    }`}
                  ></span>
                  {isCompleted
                    ? 'Đã hoàn thành'
                    : !isTabActive
                    ? 'Tạm dừng (Rời tab)'
                    : isPlaying
                    ? 'Đang học'
                    : 'Chưa phát'}
                </span>
              </div>
            </div>

            {/* Video Player Controls & Chapter Progress Info */}
            <div className="p-3.5 sm:p-5 bg-[#111827] border-t border-slate-800 text-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 flex-wrap">
                  <Clock className="w-4 h-4 text-blue-300" />
                  <span>Thời gian tích lũy chương:</span>
                  <strong className="text-white font-mono text-sm">
                    {formatTime(chapterStudySec)}
                  </strong>
                  <span className="text-slate-400 font-mono">
                    / {formatTime(chapterStdSec)}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    (Bài này: <strong className="text-blue-200 font-mono">{formatTime(studySeconds)}</strong>)
                  </span>
                </div>

                <span className="font-heading font-extrabold text-white text-sm">
                  {progressPercent}%
                </span>
              </div>

              {/* Progress Bar (Chapter-level) */}
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#3b82f6] h-full rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-1">
                <span>
                  {!isTabActive
                    ? '⚠️ Đã tự động tạm dừng tính giờ vì bạn chuyển tab/cửa sổ khác'
                    : 'Heartbeat: Tự động ghi nhận thời gian học vào chương mỗi 15 giây (dừng khi rời tab)'}
                </span>
                <div className="flex items-center gap-3">
                  {isIframeVideo && isPlaying && (
                    <button
                      onClick={() => setIsPlaying(false)}
                      className="text-blue-300 hover:text-blue-200 font-bold cursor-pointer"
                    >
                      Tạm dừng tính giờ
                    </button>
                  )}
                  {isChapterPassed ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Đã hoàn thành chương
                    </span>
                  ) : isCompleted ? (
                    <span className="text-blue-200 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Đã ghi nhận học bài này
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {/* Lesson Navigation Buttons */}
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            <button
              onClick={() => {
                if (prevLesson) {
                  navigate(`/hoc/khoahoc/${classId}/baihoc/${prevLesson.maBaiGiang}`);
                }
              }}
              disabled={!prevLesson}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Bài trước</span>
            </button>

            <span className="text-xs font-bold text-slate-500 text-center">
              Bài {currentLesson.soThuTu} / {allLessons.length}
            </span>

            <button
              onClick={() => {
                if (nextLesson) {
                  navigate(`/hoc/khoahoc/${classId}/baihoc/${nextLesson.maBaiGiang}`);
                }
              }}
              disabled={!nextLesson}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl bg-[#1e4e8c] text-white text-xs font-bold hover:bg-[#163b6b] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>Bài tiếp theo</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Lesson Details Card & Downloadable Material */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold text-slate-400">
                  {currentLesson.monHoc || 'Môn học cơ bản'} • Bài số {currentLesson.soThuTu}
                </span>
                <h1 className="text-lg sm:text-xl font-heading font-black text-slate-900 mt-0.5">
                  {currentLesson.tenBaiGiang}
                </h1>
              </div>

              {currentLesson.taiLieuDinhKem && (
                <a
                  href={currentLesson.taiLieuDinhKem}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tài liệu đính kèm</span>
                </a>
              )}
            </div>

            {/* Theory Tips Notice */}
            <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/60 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-[#1e4e8c] shrink-0 mt-0.5" />
              <div className="text-xs text-slate-700 leading-relaxed space-y-1">
                <strong className="text-slate-900 block font-heading">
                  Lưu ý học tập lý thuyết sát hạch:
                </strong>
                <p>
                  Học viên cần học đủ toàn bộ <strong>{currentChapter?.soBaiGiang || 0} bài</strong> trong chương và tích lũy tối thiểu{' '}
                  <strong>{requiredPercent}%</strong> thời lượng chuẩn của chương (
                  <strong className="font-mono">{formatTime(chapterRequiredSec)}</strong> /{' '}
                  <strong className="font-mono">{formatTime(chapterStdSec)}</strong>) để hoàn thành chương này.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentStudyWorkspacePage;
