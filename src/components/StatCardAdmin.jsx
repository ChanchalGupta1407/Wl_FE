import { cn } from '@/lib/utils';
import React, { useState } from 'react';
import Icon from './Icon/Icon';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const StatCardAdmin = ({
  iconName,
  value,
  label,
  accentColor = 'bg-[#4361ee]',
  className,
  animation = 'fade',
  breakdown = null, // Array of { label, value }
  delay = 0,
  tooltipText, // New prop for explanation text
  customIconStyle,
  maskable = false, // New prop to enable masking toggle
}) => {
  const [showData, setShowData] = useState(!maskable);

  const applyMask = (val) => {
    if (!maskable || showData) return val;
    if (val === undefined || val === null) return val;
    const strVal = String(val);
    let firstDigitFound = false;
    let masked = '';
    for (let i = 0; i < strVal.length; i++) {
      if (/[0-9]/.test(strVal[i])) {
        if (!firstDigitFound) {
          masked += strVal[i];
          firstDigitFound = true;
        } else {
          masked += 'X';
        }
      } else {
        masked += strVal[i];
      }
    }
    if (!firstDigitFound) return '1XXXX';
    return masked;
  };

  const displayValue = applyMask(value);
  const displayBreakdown = breakdown ? breakdown.map(b => ({ ...b, value: applyMask(b.value) })) : null;
  return (
    <TooltipProvider delayDuration={100}>
      <div
        className={cn(
          'bg-white/90 backdrop-blur-xl border border-slate-200/60 shadow-xl shadow-slate-200/40 rounded-2xl text-slate-800 relative p-5 flex flex-col group hover:shadow-2xl transition-all duration-300',
          (animation === 'pulse' || animation === 'both') && 'hover:animate-pulse-scale',
          (animation === 'fade' || animation === 'both') && 'animate-fade-in-up',
          className,
        )}
        style={{ animationDelay: `${delay}ms`, fillMode: 'both' }}
      >
        {/* Accent Background Glow (moved inside an overflow-hidden container) */}
        <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
          <div
            className={`absolute -top-12 -right-12 w-32 h-32 rounded-full opacity-0 blur-3xl transition-opacity group-hover:opacity-20 ${accentColor}`}
          />
        </div>

        <div className={`absolute top-0 left-0 h-1.5 w-full rounded-t-2xl ${accentColor}`} />

        <div className="flex justify-between items-start mb-6">
          <div
            className={cn(
              'rounded-xl p-2 flex items-center justify-center transition-all duration-300 group-hover:scale-110 shadow-lg',
              accentColor,
            )}
          >
            <Icon
              name={iconName}
              alt={label}
              className="w-7 h-7 sm:w-9 sm:h-9 text-white"
              style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.15))', ...customIconStyle }}
            />
          </div>
          {maskable && (
            <button
              onClick={() => setShowData(!showData)}
              className="text-slate-400 hover:text-slate-600 transition-colors p-1.5 rounded-md hover:bg-slate-100 z-10"
              title={showData ? "Hide data" : "Show data"}
            >
              {showData ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          )}
        </div>

        <div className="mt-auto">
          <div className="flex items-baseline gap-1">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-slate-800 tabular-nums">
              {displayValue}
            </h2>
          </div>
          <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-slate-500/80 mt-1.5 flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${accentColor}`} />
            {label}
            {tooltipText && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    className="ml-1 text-slate-400 hover:text-slate-600 focus:outline-none flex items-center justify-center"
                    onClick={(e) => e.preventDefault()}
                  >
                    <Icon name="Information" className="w-5 h-5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  className="max-w-[250px] text-center p-2 text-xs z-[100] bg-white border border-gray-200 shadow-md"
                >
                  {tooltipText}
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>

        {displayBreakdown && displayBreakdown.length > 0 && (
          <div className="mt-6 pt-5 border-t border-dashed border-slate-200 space-y-3">
            {displayBreakdown.map((item, i) => (
              <div
                key={i}
                className="flex justify-between items-center text-[10px] sm:text-[11px] group/item"
              >
                <span className="text-slate-500 font-bold group-hover/item:text-slate-700 transition-colors uppercase tracking-tight">
                  {item.label}
                </span>
                <span className="font-extrabold text-slate-700 tabular-nums">{item.value}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </TooltipProvider>
  );
};

export default StatCardAdmin;
