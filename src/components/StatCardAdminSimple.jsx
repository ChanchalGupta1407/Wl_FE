import { cn } from '@/lib/utils';
import React from 'react';

const StatCardAdminSimple = ({
  value,
  label,
  accentColor = 'bg-[#4361ee]',
  className,
  animation = 'fade',
}) => {
  return (
    <div
      className={cn(
        'bg-white text-card-foreground shadow-sm hover:shadow-md transition-all duration-300 rounded-xl border border-border/40 relative overflow-hidden p-4 sm:p-6 flex flex-col justify-center',
        animation === 'pulse' && 'hover:animate-pulse-scale',
        animation === 'fade' && 'animate-fade-in-up',
        className,
      )}
    >
      {/* Accent Top Bar */}
      <div className={`absolute top-0 left-0 h-1 w-full ${accentColor}`} />

      {/* Content */}
      <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
        <h2 className="text-xl sm:text-3xl font-bold text-gray-900">{value}</h2>

        <div className="text-xs sm:text-sm text-muted-foreground font-medium mt-1">{label}</div>
      </div>
    </div>
  );
};

export default StatCardAdminSimple;
