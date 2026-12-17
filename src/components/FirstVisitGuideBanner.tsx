"use client";

import { PlayCircle, X } from 'lucide-react';
import { HELP_GUIDES } from './HelpModal';
import { markGuideSeen, useIsGuideSeen } from '@/lib/seenGuides';

interface FirstVisitGuideBannerProps {
  guideId: string;
  onWatch: (guideId: string) => void;
  headingOverride?: string;
}

export default function FirstVisitGuideBanner({
  guideId,
  onWatch,
  headingOverride,
}: FirstVisitGuideBannerProps) {
  const isSeen = useIsGuideSeen(guideId);
  const guide = HELP_GUIDES.find((g) => g.id === guideId);

  if (!guide || isSeen) return null;

  const handleWatch = () => {
    markGuideSeen(guideId);
    onWatch(guideId);
  };

  const handleDismiss = () => {
    markGuideSeen(guideId);
  };

  return (
    <div
      dir="rtl"
      className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/95 px-3.5 py-2.5 text-slate-800 shadow-xs"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
          <PlayCircle size={18} />
        </div>
        <div className="min-w-0">
          <div className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
            {headingOverride ?? `פעם ראשונה ב"${guide.shortLabel}"?`}
          </div>
          <div className="text-[11px] sm:text-xs text-slate-600 truncate">
            צפה בסרטון הדרכה קצר (~30 שנ׳)
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={handleWatch}
          className="rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 transition-colors"
        >
          צפה
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="סגור הצעה להדרכה"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-100 hover:text-slate-600 transition-colors"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
