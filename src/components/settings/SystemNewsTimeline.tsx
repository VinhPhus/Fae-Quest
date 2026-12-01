import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, Wrench, TrendingUp, Layers, ShieldCheck, X } from 'lucide-react';
import { CHANGELOGS, ChangelogType, CURRENT_APP_VERSION } from '../../data/changelogs';
import './SystemNewsTimeline.css';

interface SystemNewsTimelineProps {
  onClose?: () => void;
}

type FilterId = 'all' | ChangelogType;

interface FilterTabDef {
  id: FilterId;
  label: string;
}

const FILTER_TABS: FilterTabDef[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'new', label: 'Mới' },
  { id: 'improved', label: 'Cải thiện' },
  { id: 'fixed', label: 'Sửa lỗi' },
];

const TYPE_META: Record<ChangelogType, { label: string; icon: React.ReactNode }> = {
  new: {
    label: 'Mới',
    icon: <Sparkles className="w-3 h-3" />,
  },
  improved: {
    label: 'Cải thiện',
    icon: <TrendingUp className="w-3 h-3" />,
  },
  fixed: {
    label: 'Sửa lỗi',
    icon: <Wrench className="w-3 h-3" />,
  },
};

export const SystemNewsTimeline: React.FC<SystemNewsTimelineProps> = ({ onClose }) => {
  const [activeFilter, setActiveFilter] = useState<FilterId>('all');
  const [isReady, setIsReady] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLSpanElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const counts = useMemo<Record<FilterId, number>>(() => {
    const c: Record<FilterId, number> = {
      all: CHANGELOGS.length,
      new: 0,
      improved: 0,
      fixed: 0,
    };
    for (const entry of CHANGELOGS) {
      c[entry.type] += 1;
    }
    return c;
  }, []);

  const syncPill = useCallback(() => {
    const btn = btnRefs.current[activeFilter];
    const pill = pillRef.current;
    if (!btn || !pill) return;
    pill.style.width = `${btn.offsetWidth}px`;
    pill.style.transform = `translateX(${btn.offsetLeft}px)`;
  }, [activeFilter]);

  useLayoutEffect(() => {
    syncPill();
    const raf = requestAnimationFrame(() => setIsReady(true));
    const track = trackRef.current;
    let observer: ResizeObserver | null = null;
    if (track && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => syncPill());
      observer.observe(track);
    }
    window.addEventListener('resize', syncPill);
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener('resize', syncPill);
    };
  }, [syncPill]);

  const handleRadioKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentIdx: number) => {
    let nextIdx = currentIdx;
    if (e.key === 'ArrowRight') {
      nextIdx = (currentIdx + 1) % FILTER_TABS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (currentIdx - 1 + FILTER_TABS.length) % FILTER_TABS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = FILTER_TABS.length - 1;
    } else {
      return;
    }
    e.preventDefault();
    const nextTab = FILTER_TABS[nextIdx];
    setActiveFilter(nextTab.id);
    btnRefs.current[nextTab.id]?.focus();
  };

  return (
    <section className="fq-news-card" aria-label="Tin tức và lịch sử cập nhật FaeQuest">
      {/* Header dính phía trên */}
      <div className="fq-news-hd">
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0">
            <h4 className="font-rpg font-extrabold text-sm sm:text-base text-fq-ink leading-snug">
              Có gì mới trên FaeQuest?
            </h4>
            <p className="text-[11px] sm:text-xs text-fq-ink-2 mt-0.5 leading-relaxed">
              Lịch sử tính năng, cải thiện và bản vá theo từng phiên bản
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-fq-gold-soft text-fq-gold border border-fq-gold/30 tabular-nums">
              {CURRENT_APP_VERSION}
            </span>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-fq-surface-2 hover:bg-fq-surface-3 border border-fq-line text-fq-ink-2 hover:text-fq-ink flex items-center justify-center transition cursor-pointer"
                aria-label="Đóng cửa sổ cập nhật"
                title="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Thanh lọc 4 mục với viên thuốc trượt đàn hồi */}
        <div className="fq-news-cs-scroll">
          <div
            ref={trackRef}
            role="radiogroup"
            aria-label="Lọc lịch sử cập nhật"
            className="fq-news-cs"
          >
            <span
              ref={pillRef}
              aria-hidden="true"
              className={`fq-news-pl ${!isReady ? 'is-no-trans' : ''}`}
            />
            {FILTER_TABS.map((tab, idx) => {
              const selected = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    btnRefs.current[tab.id] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveFilter(tab.id)}
                  onKeyDown={(e) => handleRadioKeyDown(e, idx)}
                  className="fq-news-cbtn"
                >
                  <span>{tab.label}</span>
                  <i>{counts[tab.id]}</i>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Vùng cuộn trục thời gian */}
      <div className="fq-news-scroll">
        <div className="fq-news-fade" aria-hidden="true" />

        <div className="fq-news-tl">
          {CHANGELOGS.map((entry, idx) => {
            const isVisible = activeFilter === 'all' || activeFilter === entry.type;
            const meta = TYPE_META[entry.type];
            const isLatest = idx === 0;
            const themeClass =
              entry.previewTheme === 'emerald'
                ? 'is-emerald'
                : entry.previewTheme === 'indigo'
                  ? 'is-indigo'
                  : 'is-gold';

            return (
              <div
                key={entry.id}
                aria-hidden={!isVisible}
                className={`fq-news-en is-type-${entry.type} ${!isVisible ? 'is-off' : ''}`}
              >
                <div className="fq-news-en-clip">
                  <div className="fq-news-in">
                    {/* Chấm tròn trạng thái trên trục dọc */}
                    <span
                      aria-hidden="true"
                      className={`fq-news-dt ${isLatest ? 'is-new' : ''}`}
                    />

                    {/* Thẻ nội dung */}
                    <article className="fq-news-item">
                      <div className="fq-news-mt">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="fq-news-tg">
                            {meta.icon}
                            <span>{meta.label}</span>
                          </span>
                          <span className="fq-news-ver">{entry.version}</span>
                          <span className="text-[11px] font-medium text-fq-ink-3 tabular-nums">
                            {entry.date}
                          </span>
                        </div>

                        {isLatest && <span className="fq-news-nw">Mới</span>}
                      </div>

                      <h5 className="text-xs sm:text-sm font-extrabold text-fq-ink leading-snug">
                        {entry.title}
                      </h5>

                      <p className="text-[11px] sm:text-xs text-fq-ink-2 mt-1 leading-relaxed">
                        {entry.description}
                      </p>

                      {entry.highlights && entry.highlights.length > 0 && (
                        <div className={`fq-news-im ${themeClass}`}>
                          <ul className="space-y-1 text-[11px] text-fq-ink-2 flex-1 min-w-0">
                            {entry.highlights.map((item, i) => (
                              <li key={i} className="flex items-start gap-1.5 leading-snug">
                                <span
                                  className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                                  style={{ backgroundColor: 'var(--fq-news-c)' }}
                                />
                                <span className="text-fq-ink">{item}</span>
                              </li>
                            ))}
                          </ul>
                          <span className="fq-news-im-badge" aria-hidden="true">
                            {entry.previewTheme === 'indigo' ? (
                              <Layers className="w-3.5 h-3.5" />
                            ) : entry.previewTheme === 'emerald' ? (
                              <ShieldCheck className="w-3.5 h-3.5" />
                            ) : (
                              <Sparkles className="w-3.5 h-3.5" />
                            )}
                          </span>
                        </div>
                      )}
                    </article>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
