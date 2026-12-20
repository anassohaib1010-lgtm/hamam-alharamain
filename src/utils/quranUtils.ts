export function toArabicIndic(value: number | string): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(value).replace(/\d/g, (d) => digits[Number(d)] ?? d);
}

export function cleanSurahDisplayName(raw: string): string {
  return raw
    .replace(/^\uFEFF/u, '')
    .replace(/^سُورَةُ\s*/u, '')
    .replace(/^سورة\s*/u, '')
    .trim();
}

/**
 * Strips the leading Bismillah that AlQuran Cloud's `quran-uthmani` edition
 * prepends inside ayah #1 for Surahs 2–114 (except Surah 9 At-Tawbah).
 * Leaves Surah 1 (Al-Fatihah) intact because Bismillah IS ayah 1 there.
 */
export function stripLeadingBismillah(
  rawText: string,
  surahNumber: number,
  numberInSurah: number
): string {
  // Always remove invisible UTF-8 BOM if present
  const noBom = rawText.replace(/^\uFEFF/u, '').trimStart();

  if (surahNumber === 1 || surahNumber === 9 || numberInSurah !== 1) {
    return noBom;
  }

  // Exact known Uthmani prefix from AlQuran Cloud API
  const exactPrefix = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
  if (noBom.startsWith(exactPrefix)) {
    return noBom.slice(exactPrefix.length).trimStart();
  }

  // Fault-tolerant fallback matching any diacritic / alef-wasla variation of Bismillah
  const stripped = noBom.replace(
    /^بِس[ْۡ]?مِ\s+[ٱا]?لل[ََّٰ]*هِ\s+[ٱا]?لر[ََّ]*حْم[َـٰ]*نِ\s+[ٱا]?لر[ََّ]*حِيمِ\s*/u,
    ''
  );
  if (stripped !== noBom && stripped.length > 0) {
    return stripped.trimStart();
  }

  // Final safeguard: normalize diacritics purely for detection and slice right after "الرحيم"
  const firstFourMatch = noBom.match(/^(\S+\s+\S+\s+\S+\s+\S+)\s+([\s\S]+)$/u);
  if (firstFourMatch) {
    const plainHead = firstFourMatch[1]
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/gu, '')
      .replace(/ٱ/gu, 'ا');
    if (plainHead === 'بسم الله الرحمن الرحيم') {
      return firstFourMatch[2].trimStart();
    }
  }

  return noBom;
}
