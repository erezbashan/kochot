"use client";

import { useEffect, useId, useRef, useState } from 'react';
import { HelpCircle, PlayCircle, X } from 'lucide-react';
import { markGuideSeen } from '@/lib/seenGuides';

export interface HelpGuide {
  id: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  videoSrc: string;
  posterSrc: string;
  width: number;
  height: number;
  steps: string[];
}

export const HELP_GUIDES: HelpGuide[] = [
  {
    id: 'teams',
    shortLabel: 'עשה כוחות',
    title: 'עשה כוחות — חלוקה ל-2 קבוצות',
    subtitle: 'בחירת שחקנים, הוספת אורח וחלוקה מאוזנת לקבוצה לבנה ושחורה',
    videoSrc: '/guides/make-teams.mp4',
    posterSrc: '/guides/make-teams-poster.jpg',
    width: 390,
    height: 844,
    steps: [
      'מקישים על השחקנים שהגיעו היום כדי לבחור אותם.',
      'הגיע אורח? גוללים ל"הוספת אורח", מזינים שם וציון משוער (0–100), לוחצים "הוסף" ומסמנים אותו ברשימה.',
      'מקישים על "עשה כוחות" לקבלת קבוצה לבנה ושחורה מאוזנות.',
      'רוצים לשנות? סוגרים, מקישים שוב על שחקן כדי לבטל או להחליף שחקנים, ולוחצים שוב "עשה כוחות".',
    ],
  },
  {
    id: 'rebalance',
    shortLabel: 'איזון מחדש',
    title: 'איזון מחדש — הצעת חילוף בין הקבוצות',
    subtitle: 'שיבוץ הקבוצות הנוכחיות וקבלת המלצה לחילוף שמאזן את המשחק',
    videoSrc: '/guides/rebalance.mp4',
    posterSrc: '/guides/rebalance-poster.jpg',
    width: 390,
    height: 844,
    steps: [
      'מקישים על השחקנים כדי לשבץ אותם: הקשה 1 = לבן, הקשה 2 = שחור, הקשה 3 = ספסל.',
      'מקישים על "הצע חילוף לאיזון קבוצות אלו" לקבלת המלצה לחילוף.',
      'החילוף מתעדכן אוטומטית ברשימות הקבוצות למטה.',
    ],
  },
  {
    id: 'subs',
    shortLabel: 'עליה מהספסל',
    title: 'עליה מהספסל — שיבוץ הוגן של מחליפים',
    subtitle: 'סימון הקבוצות שעל המגרש והעולים מהספסל לקבלת חלוקה הוגנת',
    videoSrc: '/guides/bench-subs.mp4',
    posterSrc: '/guides/bench-subs-poster.jpg',
    width: 390,
    height: 844,
    steps: [
      'מסמנים מי משחק כרגע: הקשה 1 = עולה מהספסל (סגול), הקשה 2 = לבן, הקשה 3 = שחור.',
      'מקישים פעם אחת על השחקנים שיושבים על הספסל ועולים למשחק כדי לסמן אותם ב"עולה".',
      'מקישים על "הצע חלוקה הוגנת לעולים מהספסל" — המערכת תציג לאיזו קבוצה כל עולה מצטרף ותעדכן את הקבוצות.',
    ],
  },
  {
    id: 'players_rank',
    shortLabel: 'שחקנים ודירוג',
    title: 'שחקנים — איך מדרגים את הקבוצה',
    subtitle: 'בחירת השם שלכם, גרירה לסידור השחקנים ודילוג על מי שלא מכירים',
    videoSrc: '/guides/players-ranking.mp4',
    posterSrc: '/guides/players-ranking-poster.jpg',
    width: 390,
    height: 844,
    steps: [
      'בוחרים את השם שלכם בתיבה "מי אתה?" כדי לטעון את רשימת השחקנים.',
      'גוררים את השחקנים למעלה ולמטה מהטוב ביותר למעלה (בנייד גוללים נוח בצד ימין).',
      'לא מכירים שחקן? מקישים "לא מכיר" כדי לדלג עליו — תמיד אפשר להחזיר אותו למטה בלחיצה על +.',
      'בסיום מקישים על "שמור דירוג". אפשר גם להוסיף שחקן קבוע חדש בתיבה העליונה.',
    ],
  },
  {
    id: 'settings',
    shortLabel: 'יצירה וניהול קבוצה',
    title: 'יצירה וניהול קבוצה חדשה',
    subtitle: 'התחברות, פתיחת קבוצה, הוספת שחקנים, שיתוף קישור והגדרות מנהל',
    videoSrc: '/guides/manage-group.mp4',
    posterSrc: '/guides/manage-group-poster.jpg',
    width: 390,
    height: 844,
    steps: [
      'מתחברים במסך הבית (באמצעות גוגל או אימייל), מזינים שם לקבוצה ומקישים "צור".',
      'בלשונית "שחקנים" מוסיפים את שמות החברים הקבועים בקבוצה.',
      'מקישים על "שתף" בראש המסך ושולחים את הקישור בקבוצת הוואטסאפ כדי שכולם ידרגו.',
      'בלשונית "הגדרות קבוצה" (למנהלים בלבד) שולטים בהצגת ציונים, דרישת התחברות לדירוג, ניהול קפדני וגיבוי נתונים.',
    ],
  },
];

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultGuideId?: string;
}

export default function HelpModal({ isOpen, onClose, defaultGuideId }: HelpModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const titleId = useId();
  const [manualGuideId, setManualGuideId] = useState<string | null>(null);

  const resolvedDefaultId =
    defaultGuideId && HELP_GUIDES.some((g) => g.id === defaultGuideId)
      ? defaultGuideId
      : HELP_GUIDES[0].id;
  const selectedGuideId = manualGuideId ?? resolvedDefaultId;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && selectedGuideId) {
      markGuideSeen(selectedGuideId);
    }
  }, [isOpen, selectedGuideId]);

  // Fallback light-dismiss for browsers without native <dialog closedby="any"> (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || typeof HTMLDialogElement === 'undefined') return;
    if ('closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const activeGuide = HELP_GUIDES.find((g) => g.id === selectedGuideId) ?? HELP_GUIDES[0];

  const handleClose = () => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    if (dialogRef.current) {
      dialogRef.current.returnValue = '';
    }
    setManualGuideId(null);
    onClose();
  };

  const handleSwitchGuide = (id: string) => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    setManualGuideId(id);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleClose}
      dir="rtl"
      className="m-auto w-[calc(100%-1.5rem)] max-w-lg max-h-[92dvh] rounded-2xl border border-slate-200 bg-white p-0 text-slate-800 shadow-2xl overflow-hidden"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="flex max-h-[92dvh] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3.5">
          <div className="flex items-center gap-2">
            <HelpCircle size={20} className="text-blue-600 shrink-0" />
            <h1 id={titleId} className="text-lg font-extrabold text-slate-800">
              עזרה והדרכה
            </h1>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="סגור חלון עזרה"
            className="rounded-full border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto p-4 space-y-4">
          {HELP_GUIDES.length > 1 && (
            <div className="grid grid-cols-2 gap-2">
              {HELP_GUIDES.map((guide, idx) => {
                const isSelected = guide.id === activeGuide.id;
                const isLastOdd = HELP_GUIDES.length % 2 === 1 && idx === HELP_GUIDES.length - 1;
                return (
                  <button
                    key={guide.id}
                    type="button"
                    onClick={() => handleSwitchGuide(guide.id)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                      isLastOdd ? 'col-span-2' : ''
                    } ${
                      isSelected
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <PlayCircle size={15} className="shrink-0" />
                    <span>{guide.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div>
            <h2 className="text-base font-bold text-slate-800">{activeGuide.title}</h2>
            <p className="mt-0.5 text-xs text-slate-500">{activeGuide.subtitle}</p>
          </div>

          {isOpen && (
            <div className="flex justify-center rounded-2xl bg-slate-100 p-2 border border-slate-200">
              <video
                ref={videoRef}
                key={activeGuide.id}
                controls
                playsInline
                preload="metadata"
                width={activeGuide.width}
                height={activeGuide.height}
                poster={activeGuide.posterSrc}
                className="max-h-[56dvh] w-auto rounded-xl bg-slate-950 shadow-md"
              >
                <source src={activeGuide.videoSrc} type="video/mp4" />
                הדפדפן שלך אינו תומך בניגון וידאו.
              </video>
            </div>
          )}

          <ol className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700 list-decimal list-inside">
            {activeGuide.steps.map((step, index) => (
              <li key={index} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="border-t border-slate-200 bg-slate-50 px-4 py-3">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="w-full rounded-xl bg-slate-200 py-2 text-sm font-bold text-slate-800 hover:bg-slate-300 transition-colors"
          >
            סגור
          </button>
        </div>
      </div>
    </dialog>
  );
}
