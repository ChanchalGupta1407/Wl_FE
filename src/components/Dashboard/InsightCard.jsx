import React from 'react';
import { cn } from '@/lib/utils';
import Icon from '../Icon/Icon';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const InsightCard = ({
  title,
  value,
  description,
  iconName = 'MapPin',
  accentColor = 'bg-[#0d9488]',
  className,
  tooltipText,
  delay = 0,
}) => {
  return (
    <TooltipProvider delayDuration={100}>
      <div
        className={cn(
          'group relative overflow-hidden rounded-3xl p-6 transition-all duration-500',
          'bg-white/60 backdrop-blur-2xl border border-white/40 shadow-2xl shadow-slate-200/50',
          'hover:shadow-teal-900/10 hover:-translate-y-1.5',
          'animate-fade-in-up',
          className
        )}
        style={{ animationDelay: `${delay}ms`, fillMode: 'both' }}
      >
        {/* Glow Effect */}
        <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-20 bg-teal-400" />

        <div className="flex flex-col h-full space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center space-x-2 min-w-0">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500/80 truncate">
                {title}
              </span>
              {tooltipText && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      className="text-slate-400 hover:text-teal-600 transition-colors focus:outline-none flex-shrink-0"
                    >
                      <Icon name="Information" className="w-4 h-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="top"
                    className="max-w-[250px] text-center p-3 text-xs bg-white/95 backdrop-blur-md border border-slate-200 shadow-xl rounded-xl"
                  >
                    {tooltipText}
                  </TooltipContent>
                </Tooltip>
              )}
            </div>

            <div className={cn(
              "rounded-xl p-1 flex-shrink-0 flex items-center justify-center transition-all duration-300 group-hover:scale-110 shadow-lg bg-[#0d9488]",
              accentColor
            )}>
              <Icon
                name={iconName}
                className="w-7 h-7 sm:w-8 sm:h-8 text-white"
                style={{ filter: 'brightness(0) invert(1) drop-shadow(0 2px 4px rgba(0,0,0,0.15))' }}
              />
            </div>
          </div>

          {/* Value */}
          <div className="flex-grow">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 leading-tight">
              {value}
            </h2>
            {description && (
              <p className="md:mt-3 mt-1 text-sm sm:text-base font-medium text-slate-600 leading-relaxed">
                {description}
              </p>
            )}
          </div>

          {/* Decorative Footer Element */}
          <div className="pt-4 mt-auto">
            <div className="h-1 w-12 rounded-full bg-gradient-to-r from-[#0d9488] to-[#0d9488]/20" />
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default InsightCard;
