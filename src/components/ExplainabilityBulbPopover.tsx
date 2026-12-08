import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Lightbulb, X } from 'lucide-react';
import { Language } from '../types/ids';

export interface ExplainabilityGuideContent {
  titleAr: string;
  titleEn: string;
  badgeAr?: string;
  badgeEn?: string;
  whatIsItAr: string;
  whatIsItEn: string;
  technicalActionAr: string;
  technicalActionEn: string;
  whyThisVsLegacyAr: string;
  whyThisVsLegacyEn: string;
  howToReadAr: string;
  howToReadEn: string;
}

interface ExplainabilityBulbPopoverProps {
  content: ExplainabilityGuideContent;
  lang: Language;
  size?: 'sm' | 'md';
  labelAr?: string;
  labelEn?: string;
}

export const ExplainabilityBulbPopover: React.FC<ExplainabilityBulbPopoverProps> = ({
  content,
  lang,
  size = 'sm',
  labelAr,
  labelEn,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; placeAbove: boolean }>({
    top: 0,
    left: 0,
    placeAbove: false,
  });

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);
  const popoverId = useId();

  const isAr = lang === 'ar';

  const clearHoverTimer = () => {
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  const updatePosition = () => {
    const btn = triggerRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const panelWidth = Math.min(370, window.innerWidth - 24);
    const estimatedHeight = 320;
    const spaceBelow = window.innerHeight - rect.bottom;
    const placeAbove = spaceBelow < estimatedHeight && rect.top > estimatedHeight;

    let left = isAr ? rect.right - panelWidth : rect.left;
    if (left < 12) left = 12;
    if (left + panelWidth > window.innerWidth - 12) {
      left = Math.max(12, window.innerWidth - panelWidth - 12);
    }

    const top = placeAbove
      ? Math.max(12, rect.top - 10)
      : Math.min(window.innerHeight - 20, rect.bottom + 10);
    setCoords({ top, left, placeAbove });
  };

  const handleOpenHover = () => {
    clearHoverTimer();
    updatePosition();
    setIsOpen(true);
  };

  const handleLeaveHover = () => {
    if (isPinned) return;
    clearHoverTimer();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setIsOpen(false);
    }, 180);
  };

  const handleToggleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    clearHoverTimer();
    if (isOpen) {
      setIsPinned(false);
      setIsOpen(false);
    } else {
      updatePosition();
      setIsPinned(true);
      setIsOpen(true);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsPinned(false);
        setIsOpen(false);
      }
    };

    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        panelRef.current &&
        !panelRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setIsPinned(false);
        setIsOpen(false);
      }
    };

    const onScrollOrResize = () => updatePosition();

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('scroll', onScrollOrResize, true);
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('scroll', onScrollOrResize, true);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [isOpen]);

  useEffect(() => () => clearHoverTimer(), []);

  const title = isAr ? content.titleAr : content.titleEn;
  const badge = isAr ? content.badgeAr : content.badgeEn;

  const ariaLabel = isAr
    ? labelAr ?? `التوصيف التقني: ${title}`
    : labelEn ?? `Technical specification: ${title}`;

  const popoverNode =
    isOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            id={popoverId}
            ref={panelRef}
            role="dialog"
            aria-label={title}
            dir={isAr ? 'rtl' : 'ltr'}
            onMouseEnter={clearHoverTimer}
            onMouseLeave={handleLeaveHover}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              width: 'min(372px, calc(100vw - 24px))',
              transform: coords.placeAbove ? 'translateY(-100%)' : 'translateY(0)',
              zIndex: 9999,
            }}
            className="rounded-sm border border-[#E2E8F0] dark:border-[#1A212D] bg-white dark:bg-[#0D121A] text-[#1F2328] dark:text-[#E6EDF3] overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-[#E2E8F0] dark:border-[#1A212D] bg-[#F8FAFC] dark:bg-[#080B10] flex items-start justify-between gap-2.5">
              <div className="flex items-start gap-2.5 min-w-0">
                <span className="mt-0.5 inline-flex items-center justify-center w-6 h-6 rounded-sm bg-white dark:bg-[#0D121A] border border-[#E2E8F0] dark:border-[#1A212D] text-[#0F4C5C] dark:text-[#2DD4BF] shrink-0">
                  <Lightbulb className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#1F2328] dark:text-[#E6EDF3] leading-snug">
                    {title}
                  </div>
                  {badge && (
                    <div className="text-[11px] font-mono text-[#59636E] dark:text-[#7D8590] mt-0.5">
                      {badge}
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsPinned(false);
                  setIsOpen(false);
                }}
                aria-label={isAr ? 'إغلاق التوصيف' : 'Close specification'}
                className="p-1 rounded-sm text-[#59636E] hover:text-[#1F2328] dark:text-[#7D8590] dark:hover:text-[#E6EDF3] hover:bg-[#E2E8F0]/50 dark:hover:bg-[#1A212D] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-3.5 space-y-2.5 text-xs leading-relaxed">
              <div className="space-y-0.5">
                <div className="text-[11px] font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">
                  {isAr ? '١. التعريف' : '1. Definition'}
                </div>
                <p className="text-[#475569] dark:text-[#B1BAC4]">
                  {isAr ? content.whatIsItAr : content.whatIsItEn}
                </p>
              </div>

              <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#1A212D] space-y-0.5">
                <div className="text-[11px] font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">
                  {isAr ? '٢. الآلية التقنية' : '2. Mechanism'}
                </div>
                <p className="text-[#475569] dark:text-[#B1BAC4]">
                  {isAr ? content.technicalActionAr : content.technicalActionEn}
                </p>
              </div>

              <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#1A212D] space-y-0.5">
                <div className="text-[11px] font-semibold text-[#0F4C5C] dark:text-[#2DD4BF]">
                  {isAr ? '٣. المبرر الهندسي' : '3. Engineering Justification'}
                </div>
                <p className="text-[#475569] dark:text-[#B1BAC4]">
                  {isAr ? content.whyThisVsLegacyAr : content.whyThisVsLegacyEn}
                </p>
              </div>

              <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#1A212D] space-y-0.5">
                <div className="text-[11px] font-semibold text-[#059669] dark:text-[#10B981]">
                  {isAr ? '٤. تفسير القراءة' : '4. Reading Interpretation'}
                </div>
                <p className="text-[#475569] dark:text-[#B1BAC4]">
                  {isAr ? content.howToReadAr : content.howToReadEn}
                </p>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <span className="inline-flex items-center">
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-controls={isOpen ? popoverId : undefined}
        onMouseEnter={handleOpenHover}
        onMouseLeave={handleLeaveHover}
        onClick={handleToggleClick}
        className={`inline-flex items-center justify-center rounded-sm border transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0F4C5C] dark:focus-visible:ring-[#2DD4BF] ${
          size === 'md' ? 'w-7 h-7' : 'w-5 h-5'
        } ${
          isOpen
            ? 'bg-[#0F4C5C] text-white border-[#0F4C5C]'
            : 'bg-[#F8FAFC] hover:bg-[#E2E8F0]/60 border-[#E2E8F0] text-[#59636E] hover:text-[#1F2328] dark:bg-[#080B10] dark:hover:bg-[#141C28] dark:border-[#1A212D] dark:text-[#7D8590] dark:hover:text-[#E6EDF3]'
        }`}
      >
        <Lightbulb
          className={size === 'md' ? 'w-3.5 h-3.5' : 'w-3 h-3'}
          strokeWidth={1.6}
          aria-hidden="true"
        />
      </button>
      {popoverNode}
    </span>
  );
};
