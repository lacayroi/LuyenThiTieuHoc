import React, { useState } from 'react';
import { BookOpenCheck, GraduationCap, User, X } from 'lucide-react';
import type { Grade, StudentProfile, TextbookSeries } from '../types/exam';
import { TEXTBOOK_LABELS } from '../types/exam';

interface ProfileModalProps {
  profile: StudentProfile;
  onSave: (next: StudentProfile) => void;
  onClose: () => void;
  onClearProgress: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  profile,
  onSave,
  onClose,
  onClearProgress,
}) => {
  const [name, setName] = useState(profile.name);
  const [grade, setGrade] = useState<Grade>(profile.grade);
  const [textbook, setTextbook] = useState<TextbookSeries>(profile.textbook);

  const [confirmClear, setConfirmClear] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name: name.trim() || 'Bé Chăm Học',
      grade,
      textbook,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-xl max-w-md w-full p-6 border border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-lg text-slate-800">Hồ sơ học tập của bé</h2>
              <p className="text-xs text-slate-500">Tự động lọc đúng lớp và bộ sách giáo khoa đang học</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Tên của bé
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ví dụ: Minh Anh"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none text-base sm:text-sm font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Khối lớp đang học
            </label>
            <div className="grid grid-cols-4 gap-2">
              {([2, 3, 4, 5] as Grade[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGrade(g)}
                  className={`py-2.5 rounded-xl text-sm font-bold border transition cursor-pointer ${
                    grade === g
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-300'
                  }`}
                >
                  Lớp {g}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <BookOpenCheck className="w-4 h-4 text-emerald-600" />
              Bộ sách giáo khoa chuẩn Bộ GD&ĐT
            </label>
            <div className="space-y-2">
              {(['kntt', 'ctst', 'cd'] as TextbookSeries[]).map((tb) => (
                <button
                  key={tb}
                  type="button"
                  onClick={() => setTextbook(tb)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-sm font-semibold transition flex items-center justify-between cursor-pointer ${
                    textbook === tb
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span>{TEXTBOOK_LABELS[tb].name}</span>
                  <span
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      textbook === tb ? 'border-emerald-600' : 'border-slate-300'
                    }`}
                  >
                    {textbook === tb && <span className="w-2 h-2 rounded-full bg-emerald-600" />}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                if (!confirmClear) {
                  setConfirmClear(true);
                  return;
                }
                onClearProgress();
                onClose();
              }}
              className={`text-left text-xs font-semibold cursor-pointer ${
                confirmClear ? 'rounded-xl bg-pen text-white px-3 py-2' : 'text-rose-600 hover:text-rose-700 underline'
              }`}
            >
              {confirmClear ? 'Bấm lần nữa để xóa hết điểm và sao' : 'Xóa lịch sử làm bài'}
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer"
              >
                Lưu
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
