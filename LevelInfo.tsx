import React, { useEffect, useRef, useState } from 'react';
import { Info, X } from 'lucide-react';

interface LevelInfoProps {
  title: string;
  description: string;
  align?: 'left' | 'right';
}

export const LevelInfo: React.FC<LevelInfoProps> = ({
  title,
  description,
  align = 'right',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={title}
        aria-expanded={open}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-colors hover:border-amber-400/40 hover:bg-amber-400/10 hover:text-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
      >
        <Info className="h-4 w-4" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={title}
          className={`absolute top-10 z-50 w-72 rounded-xl border border-amber-400/25 bg-[#1b1f33] p-4 shadow-2xl shadow-black/60 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          <div className="mb-1.5 flex items-start justify-between gap-2">
            <h4 className="font-display text-sm font-semibold text-amber-200">
              {title}
            </h4>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close information"
              className="rounded p-0.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="text-xs leading-relaxed text-slate-300">{description}</p>
        </div>
      )}
    </div>
  );
};
