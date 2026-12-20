import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          compact
            ? 'h-9 px-2.5 rounded-full border border-[#cfb066]/45 bg-[#0d362a]/90 text-[#e5cb89] hover:bg-[#134737] text-[11.5px] font-bold flex items-center gap-1 transition-colors shrink-0 whitespace-nowrap'
            : 'w-full py-2.5 px-4 rounded-xl gold-btn-gradient text-[#062119] font-bold text-[13.5px] flex items-center justify-center gap-2 transition-all'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{compact ? 'تثبيت' : 'تثبيت التطبيق على الهاتف'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            compact
              ? 'h-9 px-2.5 rounded-full border border-[#cfb066]/45 bg-[#0d362a]/90 text-[#e5cb89] hover:bg-[#134737] text-[11.5px] font-bold flex items-center gap-1 transition-colors shrink-0 whitespace-nowrap'
              : 'w-full py-2.5 px-4 rounded-xl border border-[#cfb066]/45 bg-[#0d362a] text-[#e5cb89] font-bold text-[13.5px] flex items-center justify-center gap-2 transition-all'
          }
        >
          <Share className="w-4 h-4 shrink-0" />
          <span>{compact ? 'تثبيت' : 'تثبيت التطبيق على الآيفون'}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
            <div className="w-full max-w-[340px] rounded-2xl border border-[#cfb066]/55 bg-[#07261c] p-5 space-y-3 text-right shadow-[0_20px_50px_rgba(0,0,0,0.7)]">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#e5cb89]">تثبيت على iPhone / iPad</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="w-8 h-8 rounded-full bg-[#0d362a] text-[#b9c5bd] flex items-center justify-center"
                  aria-label="إغلاق"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="text-[13px] leading-relaxed text-[#f2efe5] space-y-1.5 list-decimal pr-4">
                <li>اضغط على زر <strong>مشاركة (Share)</strong> أسفل متصفح Safari.</li>
                <li>اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.</li>
                <li>اضغط <strong>إضافة</strong> وسيظهر التطبيق بأيقونته مباشرة.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl gold-btn-gradient text-[#062119] font-bold text-[13px]"
              >
                حسناً
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
