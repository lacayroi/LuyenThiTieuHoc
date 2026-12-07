import type { ExamAttempt, ExamPaper, ExamTrack } from '../types/exam';

/** TIMO & Archimedes show raw points; school subjects are shown on the 10-point scale. */
export function usesRawPoints(track: ExamTrack): boolean {
  return track === 'timo' || track === 'archimedes';
}

export function percentOf(score: number, max: number): number {
  return max > 0 ? Math.round((score / max) * 100) : 0;
}

export function scale10(score: number, max: number): number {
  return max > 0 ? Math.round((score / max) * 100) / 10 : 0;
}

export function scoreDisplay(exam: Pick<ExamPaper, 'track'>, attempt: Pick<ExamAttempt, 'score' | 'maxAutoScore'>): string {
  return usesRawPoints(exam.track)
    ? `${attempt.score}/${attempt.maxAutoScore}đ`
    : `${scale10(attempt.score, attempt.maxAutoScore)}đ`;
}

/** 0–3 stars from a percentage. */
export function starsFor(pct: number): number {
  if (pct >= 90) return 3;
  if (pct >= 70) return 2;
  if (pct >= 50) return 1;
  return 0;
}

export function cheerFor(pct: number): { emoji: string; title: string; message: string } {
  if (pct >= 90) return { emoji: '🏆', title: 'Xuất sắc!', message: 'Con giỏi quá! Hãy thử sức với đề khó hơn nhé!' };
  if (pct >= 70) return { emoji: '🎉', title: 'Giỏi lắm!', message: 'Gần đạt điểm tối đa rồi! Xem lại vài câu sai là hoàn hảo.' };
  if (pct >= 50) return { emoji: '👍', title: 'Khá tốt!', message: 'Con đã nắm được bài. Luyện thêm chút nữa sẽ giỏi hơn!' };
  return { emoji: '💪', title: 'Cố lên nào!', message: 'Đọc kỹ lời giải rồi làm lại câu sai, con sẽ tiến bộ nhanh thôi!' };
}

/** Reads English text aloud with the browser / OS speech engine. */
export function speakEnglish(text: string): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = 0.85;
  const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith('en'));
  if (voice) u.voice = voice;
  synth.speak(u);
  return true;
}
