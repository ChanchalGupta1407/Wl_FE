import { cn } from '@/lib/utils';
import React from 'react';

const StatCardAdmin = ({
  icon,
  value,
  label,
  accentColor = 'bg-[#4361ee]',
  className,
  animation = 'fade',
}) => {
  return (
    <div
      className={cn(
        'bg-white text-card-foreground shadow-sm hover:shadow-md transition-shadow duration-300 rounded-xl border border-border/40 relative overflow-hidden p-6 min-h-[140px] flex flex-col',
        animation === 'pulse' && 'hover:animate-pulse-scale',
        animation === 'fade' && 'animate-fade-in-up',
        className,
      )}
    >
      <div className={`absolute top-0 left-0 h-1 w-full ${accentColor}`} />
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 rounded-lg bg-muted/50">{icon}</div>
      </div>
      <div className="mt-auto">
        <div className="text-4xl font-bold">{value}</div>
        <div className="text-sm text-muted-foreground font-medium mt-1">{label}</div>
      </div>
    </div>
  );
};

export default StatCardAdmin;
