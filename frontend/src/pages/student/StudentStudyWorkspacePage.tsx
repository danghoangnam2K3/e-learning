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
        <div className="w-10 h-10 border-4 border-amber-400/20 border-t-amber-400 rounded-full animate-spin"></div>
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
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs hover:bg-amber-300 transition-colors"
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(`/hoc/khoahoc/${classId}`)}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            title="Quay lại chi tiết khóa học"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider block">
              {curriculum.thongTinKhoaHoc.tenKhoaHoc} • {curriculum.thongTinLop.tenLopHoc}
            </span>
            <h2 className="text-sm sm:text-base font-heading font-black text-slate-900 truncate">
              {currentChapter?.tenChuong}
            </h2>
          </div>
        </div>

        {/* Sync & Heartbeat Indicator */}
        <div className="flex items-center gap-3">
          {heartbeatNotice && (
            <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 animate-fadeIn">
              {heartbeatNotice}
            </span>
          )}

          <button
            onClick={handleManualSync}
            disabled={isHeartbeatSyncing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
            title="Đồng bộ thủ công"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isHeartbeatSyncing ? 'animate-spin' : ''}`} />
            <span>Lưu tiến độ</span>
          </button>
        </div>
      </div>

      {/* 2. Main Study Grid: Left Syllabus Sidebar + Center Video Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* --- CỘT BÊN TRÁI: DANH MỤC CÂY BÀI HỌC CỦA KHÓA HỌC (4 COLUMNS) --- */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col h-[750px]">
          <div className="p-4 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <List className="w-4 h-4 text-amber-500" />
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
                            ? 'bg-amber-400 text-slate-950 font-bold shadow-md shadow-amber-400/20'
                            : isDone
                            ? 'bg-emerald-50/60 text-slate-700 hover:bg-emerald-50 border border-emerald-100'
                            : 'text-slate-600 hover:bg-slate-100/80'
                        }`}
                      >
                        <div className="shrink-0">
                          {isDone ? (
                            <CheckCircle2
                              className={`w-4 h-4 ${
                                isCurrent ? 'text-slate-950' : 'text-emerald-600'
                              }`}
                            />
                          ) : (
                            <Play
                              className={`w-3.5 h-3.5 ${
                                isCurrent ? 'text-slate-950' : 'text-slate-400'
                              }`}
                            />
                          )}
                        </div>

                        <span className="flex-1 truncate">{l.tenBaiGiang}</span>
                        <span
                          className={`text-[10px] shrink-0 font-medium font-mono ${
                            isCurrent ? 'text-slate-900' : isDone ? 'text-emerald-600' : 'text-slate-400'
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

        {/* --- KHU VỰC CHÍNH GIỮA: LESSON WORKSPACE & VIDEO PLAYER (8 COLUMNS) --- */}
        <div className="lg:col-span-8 space-y-5">
          {/* Video Player Box */}
          <div className="bg-[#0b101c] rounded-3xl overflow-hidden shadow-2xl border border-slate-800 flex flex-col">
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
                            className="px-6 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-lg shadow-amber-400/30 flex items-center gap-2 cursor-pointer transition-all"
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
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-tr from-slate-950 via-[#0e1628] to-slate-900 relative">
                  <div className="absolute inset-0 bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:24px_24px] opacity-10"></div>

                  <div className="relative z-10 space-y-4 max-w-md">
                    <div className="w-20 h-20 rounded-full bg-amber-400/20 border-2 border-amber-400/40 flex items-center justify-center mx-auto text-amber-400 shadow-xl shadow-amber-400/10">
                      {isPlaying ? (
                        <Video className="w-10 h-10 animate-pulse text-amber-400" />
                      ) : (
                        <Play className="w-10 h-10 translate-x-0.5 text-amber-400" />
                      )}
                    </div>

                    <div>
                      <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest block mb-1">
                        Video Bài Giảng Lý Thuyết Sát Hạch
                      </span>
                      <h3 className="text-lg font-heading font-black text-white leading-snug">
                        {currentLesson.tenBaiGiang}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Hệ thống đang tích lũy thời gian học trực tuyến theo chuẩn đào tạo
                      </p>
                    </div>

                    <div className="flex items-center justify-center gap-3 pt-2">
                      <button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="px-6 py-2.5 rounded-full bg-amber-400 text-slate-950 font-bold text-xs hover:bg-amber-300 transition-all flex items-center gap-2 shadow-lg shadow-amber-400/20 cursor-pointer"
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="w-4 h-4 fill-slate-950" />
                            <span>Tạm dừng video</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 fill-slate-950" />
                            <span>Tiếp tục học</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Status Badge in Top-Right */}
              <div className="absolute top-4 right-4 z-20">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5 shadow-md ${
                    isCompleted
                      ? 'bg-emerald-500 text-white'
                      : isPlaying
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300 border border-slate-700'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isCompleted ? 'bg-white' : isEffectivelyCounting ? 'bg-slate-950 animate-ping' : 'bg-slate-400'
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
            <div className="p-5 bg-[#0e1628] border-t border-slate-800 text-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 flex-wrap">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>Thời gian tích lũy chương:</span>
                  <strong className="text-white font-mono text-sm">
                    {formatTime(chapterStudySec)}
                  </strong>
                  <span className="text-slate-400 font-mono">
                    / {formatTime(chapterStdSec)}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    (Bài này: <strong className="text-amber-300 font-mono">{formatTime(studySeconds)}</strong>)
                  </span>
                </div>

                <span className="font-heading font-black text-amber-400 text-sm">
                  {progressPercent}%
                </span>
              </div>

              {/* Progress Bar (Chapter-level) */}
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-amber-500 to-amber-300 h-full rounded-full transition-all duration-300"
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
                      className="text-amber-300 hover:text-amber-200 font-bold cursor-pointer"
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
                    <span className="text-amber-300 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Đã ghi nhận học bài này
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {/* Lesson Navigation Buttons */}
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={() => {
                if (prevLesson) {
                  navigate(`/hoc/khoahoc/${classId}/baihoc/${prevLesson.maBaiGiang}`);
                }
              }}
              disabled={!prevLesson}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Bài trước</span>
            </button>

            <span className="text-xs font-bold text-slate-500">
              Bài {currentLesson.soThuTu} / {allLessons.length}
            </span>

            <button
              onClick={() => {
                if (nextLesson) {
                  navigate(`/hoc/khoahoc/${classId}/baihoc/${nextLesson.maBaiGiang}`);
                }
              }}
              disabled={!nextLesson}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-amber-400/20"
            >
              <span>Bài tiếp theo</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Lesson Details Card & Downloadable Material */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold text-slate-400">
                  {currentLesson.monHoc || 'Môn học cơ bản'} • Bài số {currentLesson.soThuTu}
                </span>
                <h1 className="text-xl font-heading font-black text-slate-900 mt-0.5">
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
              <Sparkles className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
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
