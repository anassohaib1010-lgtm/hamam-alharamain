import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Loader2,
  Pause,
  Play,
  Search,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import { APP_IMAGES, INITIAL_SURAHS, SURAH_START_PAGES } from '../data/appData';
import type { AyahItem, QuranBookmark, SurahMeta } from '../types';
import { cleanSurahDisplayName, stripLeadingBismillah, toArabicIndic } from '../utils/quranUtils';
import { CardCornerBrackets, ResilientImage } from './Ornaments';

interface QuranViewProps {
  bookmark: QuranBookmark;
  onSaveBookmark: (bookmark: QuranBookmark) => void;
  onNotify: (msg: string) => void;
}

export function QuranView({
  bookmark,
  onSaveBookmark,
  onNotify,
}: QuranViewProps) {
  const [surahs, setSurahs] = useState<SurahMeta[]>(INITIAL_SURAHS);
  const [loadingList, setLoadingList] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Audio / Surah list reader state
  const [activeSurah, setActiveSurah] = useState<SurahMeta | null>(null);
  const [ayahs, setAyahs] = useState<AyahItem[]>([]);
  const [loadingReader, setLoadingReader] = useState(false);
  const [readerError, setReaderError] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState<number>(24);

  // Audio playback state (Mishary Alafasy ar.alafasy)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ayahRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const surahsRef = useRef<SurahMeta[]>(INITIAL_SURAHS);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    surahsRef.current = surahs;
  }, [surahs]);

  // Load full 114 surah index from AlQuran Cloud API
  useEffect(() => {
    let mounted = true;
    setLoadingList(true);
    fetch('https://api.alquran.cloud/v1/surah')
      .then((r) => r.json())
      .then((json: { code?: number; data?: SurahMeta[] }) => {
        if (!mounted || !Array.isArray(json.data)) return;
        const enriched = json.data.map((s) => ({
          ...s,
          startPage: SURAH_START_PAGES[s.number] ?? 1,
        }));
        setSurahs(enriched);
      })
      .catch(() => {
        // Keep INITIAL_SURAHS fallback seamlessly
      })
      .finally(() => {
        if (mounted) setLoadingList(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setPlayingIndex(null);
  };

  const playAyahFromList = (list: AyahItem[], index: number, surahMeta: SurahMeta, forceStart = false) => {
    const ayah = list[index];
    if (!ayah) return;

    if (!forceStart && playingIndex === index && isPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }

    if (!forceStart && playingIndex === index && !isPlaying && audioRef.current) {
      audioRef.current.play().catch(() => {
        onNotify('تعذر تشغيل التلاوة الصوتية الآن');
      });
      setIsPlaying(true);
      return;
    }

    if (!audioRef.current) {
      audioRef.current = new Audio();
    }

    const fallbackUrl = `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${ayah.number}.mp3`;
    let triedFallback = false;

    const audio = audioRef.current;
    audio.src = ayah.audio || fallbackUrl;
    audio.onended = () => {
      if (index + 1 < list.length) {
        playAyahFromList(list, index + 1, surahMeta, true);
      } else {
        // Automatically advance to the next Surah and continue reciting!
        const allSurahs = surahsRef.current;
        const nextNumber = surahMeta.number < 114 ? surahMeta.number + 1 : 1;
        const nextSurah = allSurahs.find((s) => s.number === nextNumber);

        if (nextSurah) {
          if (surahMeta.number === 114) {
            onNotify('ختمت القرآن الكريم بفضل الله — جاري البدء من سورة الفاتحة');
          } else {
            onNotify(
              `اكتملت سورة ${cleanSurahDisplayName(surahMeta.name)} — جاري الانتقال إلى سورة ${cleanSurahDisplayName(nextSurah.name)}`
            );
          }
          openSurahForAudio(nextSurah, 1, true);
        } else {
          setIsPlaying(false);
          setPlayingIndex(null);
        }
      }
    };
    audio.onerror = () => {
      if (!triedFallback && audio.src !== fallbackUrl) {
        triedFallback = true;
        audio.src = fallbackUrl;
        audio.play().catch(() => {
          setIsPlaying(false);
          onNotify('تعذر تشغيل صوت هذه الآية');
        });
      } else {
        setIsPlaying(false);
        onNotify('تعذر تشغيل صوت هذه الآية');
      }
    };

    setPlayingIndex(index);
    setIsPlaying(true);

    // Gently scroll active ayah into view
    ayahRefs.current[ayah.numberInSurah]?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });

    onSaveBookmark({
      surahNumber: surahMeta.number,
      surahName: cleanSurahDisplayName(surahMeta.name),
      page: ayah.page,
      ayahNumberInSurah: ayah.numberInSurah,
    });

    audio.play().catch(() => {
      setIsPlaying(false);
      onNotify('اضغط على زر التشغيل للاستماع للتلاوة');
    });
  };

  const openSurahForAudio = async (surah: SurahMeta, focusAyah?: number, autoPlay = false) => {
    stopAudio();
    setActiveSurah(surah);
    setLoadingReader(true);
    setReaderError(null);
    setAyahs([]);
    ayahRefs.current = {};

    try {
      const res = await fetch(
        `https://api.alquran.cloud/v1/surah/${surah.number}/editions/quran-uthmani,ar.alafasy`
      );
      if (!res.ok) throw new Error('Failed to load surah');
      const json = (await res.json()) as {
        data?: Array<{
          ayahs: Array<{
            number: number;
            numberInSurah: number;
            text: string;
            page: number;
            juz: number;
            audio?: string;
            audioSecondary?: string[];
          }>;
        }>;
      };

      const textEdition = json.data?.[0]?.ayahs ?? [];
      const audioEdition = json.data?.[1]?.ayahs ?? [];
      const merged: AyahItem[] = textEdition.map((a, idx) => ({
        number: a.number,
        numberInSurah: a.numberInSurah,
        text: stripLeadingBismillah(a.text, surah.number, a.numberInSurah),
        page: a.page,
        juz: a.juz,
        audio:
          audioEdition[idx]?.audio ||
          audioEdition[idx]?.audioSecondary?.[0] ||
          `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${a.number}.mp3`,
      }));

      setAyahs(merged);

      const targetIdx = focusAyah
        ? Math.max(0, merged.findIndex((a) => a.numberInSurah === focusAyah))
        : 0;
      const initialAyah = merged[targetIdx];

      if (initialAyah) {
        onSaveBookmark({
          surahNumber: surah.number,
          surahName: cleanSurahDisplayName(surah.name),
          page: initialAyah.page,
          ayahNumberInSurah: initialAyah.numberInSurah,
        });
      }

      window.setTimeout(() => {
        if (initialAyah && targetIdx > 0) {
          ayahRefs.current[initialAyah.numberInSurah]?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        }
        if (autoPlay && merged.length > 0) {
          playAyahFromList(merged, targetIdx, surah, true);
        }
      }, 150);
    } catch {
      setReaderError('تعذر تحميل السورة الآن. يرجى التحقق من اتصال الإنترنت والمحاولة مجدداً.');
    } finally {
      setLoadingReader(false);
    }
  };

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        s.name.includes(q) ||
        cleanSurahDisplayName(s.name).includes(q) ||
        s.englishName.toLowerCase().includes(q) ||
        String(s.number) === q
    );
  }, [surahs, searchQuery]);

  // ---------- SURAH AUDIO & AYAH LIST VIEW ----------
  if (activeSurah) {
    const displaySurahName = cleanSurahDisplayName(activeSurah.name);
    const currentAyah = playingIndex !== null ? ayahs[playingIndex] : ayahs[0];

    return (
      <div className="flex flex-col min-h-full pb-24 animate-fade-soft">
        {/* Reader Top Bar */}
        <div className="sticky top-0 z-20 -mx-4 px-4 py-2.5 bg-[#062119]/95 backdrop-blur-md border-b border-[#cfb066]/25 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              setActiveSurah(null);
            }}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-[#0d362a] border border-[#cfb066]/35 text-[#e5cb89] hover:bg-[#134737] transition-colors shrink-0"
            aria-label="العودة إلى قائمة السور"
          >
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="text-center min-w-0">
            <h2 className="text-[17px] font-bold text-[#e5cb89] truncate font-serif-ar">
              سورة {displaySurahName}
            </h2>
            <p className="text-[11px] text-[#b9c5bd] tabular-nums">
              {activeSurah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}
              <span className="mx-1.5 text-[#cfb066]/50">·</span>
              {activeSurah.numberOfAyahs} آية
              {currentAyah ? ` · ص ${currentAyah.page}` : ''}
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setFontSize((f) => Math.max(18, f - 2))}
              className="w-8 h-8 rounded-lg bg-[#0d362a] border border-[#cfb066]/25 text-[#e5cb89] text-[12px] font-bold hover:bg-[#134737]"
              aria-label="تصغير الخط"
            >
              -
            </button>
            <button
              type="button"
              onClick={() => setFontSize((f) => Math.min(34, f + 2))}
              className="w-8 h-8 rounded-lg bg-[#0d362a] border border-[#cfb066]/25 text-[#e5cb89] text-[12px] font-bold hover:bg-[#134737]"
              aria-label="تكبير الخط"
            >
              +
            </button>
          </div>
        </div>

        {/* Action Strip: Listen Full Surah + Pure Full-Screen Reading Mode + Bookmark */}
        <div className="flex items-center gap-2 mt-3">
          <button
            type="button"
            disabled={loadingReader || ayahs.length === 0}
            onClick={() => {
              if (isPlaying) {
                if (audioRef.current) audioRef.current.pause();
                setIsPlaying(false);
              } else {
                playAyahFromList(ayahs, playingIndex ?? 0, activeSurah);
              }
            }}
            className="flex-1 gold-btn-gradient text-[#062119] font-bold text-[12.5px] py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 disabled:opacity-50 active:scale-[0.99] whitespace-nowrap"
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            <span>{isPlaying ? 'إيقاف التلاوة' : 'تشغيل التلاوة'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const target = currentAyah ?? ayahs[0];
              if (!target) return;
              onSaveBookmark({
                surahNumber: activeSurah.number,
                surahName: displaySurahName,
                page: target.page,
                ayahNumberInSurah: target.numberInSurah,
              });
              onNotify(`تم حفظ علامة القراءة: ${displaySurahName} — آية ${target.numberInSurah}`);
            }}
            className="w-10 h-10 rounded-xl bg-[#0d362a] border border-[#cfb066]/40 text-[#e5cb89] flex items-center justify-center hover:bg-[#144636] shrink-0"
            aria-label="حفظ علامة القراءة"
          >
            <Bookmark className="w-4 h-4" />
          </button>
        </div>

        {/* Loading / Error / Ayah List */}
        {loadingReader && (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#b9c5bd]">
            <Loader2 className="w-7 h-7 text-[#cfb066] animate-spin" />
            <span className="text-[13px]">جاري تحميل آيات سورة {displaySurahName}...</span>
          </div>
        )}

        {readerError && !loadingReader && (
          <div className="mt-6 rounded-2xl border border-[#cfb066]/35 bg-[#0a2f24] p-5 text-center space-y-3">
            <p className="text-[14px] text-[#f7f3e8]">{readerError}</p>
            <button
              type="button"
              onClick={() => openSurahForAudio(activeSurah)}
              className="gold-btn-gradient text-[#062119] font-bold text-[13px] px-5 py-2 rounded-xl"
            >
              إعادة المحاولة
            </button>
          </div>
        )}

        {!loadingReader && !readerError && ayahs.length > 0 && (
          <div className="mt-4 relative rounded-2xl border border-[#cfb066]/40 bg-[#07261c]/95 p-4 space-y-4">
            <CardCornerBrackets />
            {activeSurah.number !== 1 && activeSurah.number !== 9 && (
              <div className="text-center py-2 border-b border-[#cfb066]/20">
                <p className="font-quran text-[24px] text-[#e5cb89]">
                  بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                </p>
              </div>
            )}

            <div className="space-y-3">
              {ayahs.map((ayah, idx) => {
                const isActive = playingIndex === idx;
                return (
                  <button
                    key={ayah.number}
                    ref={(el) => {
                      ayahRefs.current[ayah.numberInSurah] = el;
                    }}
                    type="button"
                    onClick={() => playAyahFromList(ayahs, idx, activeSurah)}
                    className={`w-full text-right rounded-xl p-3 transition-colors border ${
                      isActive
                        ? 'bg-[#cfb066]/18 border-[#e5cb89]/60'
                        : 'bg-transparent border-transparent hover:bg-[#0d362a]/75 hover:border-[#cfb066]/20'
                    }`}
                  >
                    <p
                      className={`font-quran leading-[2.15] text-right ${
                        isActive ? 'text-[#fff7df]' : 'text-[#f4efe1]'
                      }`}
                      style={{ fontSize: `${fontSize}px` }}
                    >
                      {ayah.text}{' '}
                      <span className="inline-block text-[#e5cb89] text-[0.78em] font-serif-ar mx-1 align-middle">
                        ﴿{toArabicIndic(ayah.numberInSurah)}﴾
                      </span>
                    </p>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-[#b9c5bd]/80">
                      <span className="inline-flex items-center gap-1">
                        <Volume2 className={`w-3.5 h-3.5 ${isActive ? 'text-[#e5cb89]' : 'text-[#cfb066]/70'}`} />
                        <span>{isActive && isPlaying ? 'جاري التلاوة' : 'اضغط للاستماع'}</span>
                      </span>
                      <span className="tabular-nums">صفحة {toArabicIndic(ayah.page)} · جزء {toArabicIndic(ayah.juz)}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Next / Previous Surah quick controls */}
            <div className="pt-3 border-t border-[#cfb066]/20 flex items-center justify-between gap-2.5">
              <button
                type="button"
                disabled={activeSurah.number <= 1}
                onClick={() => {
                  const prev = surahs.find((s) => s.number === activeSurah.number - 1);
                  if (prev) openSurahForAudio(prev, 1, isPlaying);
                }}
                className="flex-1 py-2.5 px-3 rounded-xl border border-[#cfb066]/35 bg-[#0a3024] text-[#e5cb89] text-[12.5px] font-bold flex items-center justify-center gap-1 disabled:opacity-35 hover:bg-[#104233]"
              >
                <ChevronRight className="w-4 h-4" />
                <span>السورة السابقة</span>
              </button>

              <button
                type="button"
                disabled={activeSurah.number >= 114}
                onClick={() => {
                  const next = surahs.find((s) => s.number === activeSurah.number + 1);
                  if (next) openSurahForAudio(next, 1, isPlaying);
                }}
                className="flex-1 py-2.5 px-3 rounded-xl gold-btn-gradient text-[#062119] text-[12.5px] font-bold flex items-center justify-center gap-1 disabled:opacity-35"
              >
                <span>السورة التالية</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Mini Sticky Audio Controller */}
        {playingIndex !== null && ayahs[playingIndex] && (
          <div className="fixed left-1/2 -translate-x-1/2 bottom-[calc(76px+env(safe-area-inset-bottom))] sm:bottom-[76px] w-[calc(100%-28px)] max-w-[356px] z-30 rounded-2xl border border-[#cfb066]/60 bg-[#08291f]/95 backdrop-blur-md px-3.5 py-2.5 shadow-[0_12px_28px_rgba(0,0,0,0.6)] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[12px] font-bold text-[#e5cb89] truncate">
                سورة {displaySurahName} — آية {ayahs[playingIndex].numberInSurah}
              </p>
              <p className="text-[10px] text-[#b9c5bd]">مشاري راشد العفاسي</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => playAyahFromList(ayahs, Math.max(0, playingIndex - 1), activeSurah, true)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#f7f3e8] hover:bg-[#124335]"
                aria-label="الآية السابقة"
              >
                <SkipForward className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => playAyahFromList(ayahs, playingIndex, activeSurah)}
                className="w-9 h-9 rounded-full gold-btn-gradient text-[#062119] flex items-center justify-center"
                aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
              </button>
              <button
                type="button"
                onClick={() => playAyahFromList(ayahs, Math.min(ayahs.length - 1, playingIndex + 1), activeSurah, true)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#f7f3e8] hover:bg-[#124335]"
                aria-label="الآية التالية"
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={stopAudio}
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#b9c5bd] hover:text-white"
                aria-label="إغلاق المشغل"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ---------- MAIN QURAN INDEX VIEW ----------
  return (
    <div className="space-y-4 pb-6 animate-fade-soft">
      {/* Page Title */}
      <div className="pt-1 flex items-end justify-between">
        <h1 className="text-[28px] leading-tight font-bold text-[#e5cb89] tracking-tight">
          القرآن الكريم
        </h1>
        {loadingList && <Loader2 className="w-4 h-4 text-[#cfb066] animate-spin mb-2" />}
      </div>

      {/* Continue Reading Hero Card */}
      <div className="relative rounded-2xl overflow-hidden border border-[#cfb066]/55 bg-[#092b21] shadow-[0_10px_28px_rgba(0,0,0,0.42)]">
        <div className="absolute inset-y-0 left-0 w-[58%]">
          <ResilientImage src={APP_IMAGES.quranOpen} alt="مصحف شريف مفتوح بإضاءة دافئة" className="object-center" />
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(270deg, rgba(6, 30, 22, 0.98) 0%, rgba(7, 34, 25, 0.92) 48%, rgba(7, 34, 25, 0.35) 100%)',
          }}
        />
        <CardCornerBrackets />

        <div className="relative z-10 flex flex-col justify-center items-start px-5 py-4">
          <h2 className="text-[19px] font-bold text-[#e5cb89]">متابعة من حيث توقفت</h2>
          <p className="text-[13px] text-[#f2efe5] mt-0.5 tabular-nums">
            سورة {bookmark.surahName} · آية {toArabicIndic(bookmark.ayahNumberInSurah)} · صفحة {toArabicIndic(bookmark.page)}
          </p>

          <button
            type="button"
            onClick={() => {
              const target =
                surahs.find((s) => s.number === bookmark.surahNumber) ??
                INITIAL_SURAHS[1] ??
                INITIAL_SURAHS[0];
              openSurahForAudio(target, bookmark.ayahNumberInSurah, false);
            }}
            className="mt-3.5 gold-btn-gradient text-[#062119] font-bold text-[12.5px] py-2.5 px-4 rounded-xl inline-flex items-center justify-center gap-1.5 shadow-md active:scale-[0.98] whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>متابعة القراءة والاستماع</span>
          </button>
        </div>
      </div>

      {/* Surahs List */}
      <div className="space-y-3">
        {/* Quick Surah Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#cfb066]/75 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث باسم السورة أو رقمها..."
            className="w-full rounded-xl border border-[#cfb066]/30 bg-[#08261d]/85 pr-10 pl-3 py-2.5 text-[13px] text-[#f7f3e8] placeholder:text-[#96a79d] focus:outline-none focus:border-[#e5cb89]/70"
          />
        </div>

        <div className="rounded-2xl border border-[#cfb066]/30 bg-[#08271e]/85 divide-y divide-[#cfb066]/15 overflow-hidden">
          {filteredSurahs.length === 0 ? (
            <div className="py-10 text-center text-[13px] text-[#b9c5bd]">
              لا توجد سورة مطابقة للبحث
            </div>
          ) : (
            filteredSurahs.map((surah) => (
              <button
                key={surah.number}
                type="button"
                onClick={() => openSurahForAudio(surah, 1, false)}
                className="w-full flex items-center justify-between gap-2 px-4 py-3 text-right hover:bg-[#0e392c]/80 transition-colors active:bg-[#124535]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-9 h-9 rounded-full border border-[#cfb066]/45 bg-[#0a3024] flex items-center justify-center text-[13px] font-bold text-[#e5cb89] tabular-nums shrink-0">
                    {surah.number}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[16px] font-bold text-[#f7f3e8] truncate">
                      {cleanSurahDisplayName(surah.name)}
                    </p>
                    <p className="text-[12px] text-[#b9c5bd] tabular-nums">
                      {surah.numberOfAyahs} {surah.numberOfAyahs <= 10 ? 'آيات' : 'آية'}
                      <span className="mx-1.5 text-[#cfb066]/45">·</span>
                      {surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Headphones className="w-4 h-4 text-[#cfb066]/75" />
                  <ChevronLeft className="w-4 h-4 text-[#cfb066]/80" />
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
