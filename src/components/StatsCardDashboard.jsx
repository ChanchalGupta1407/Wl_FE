import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import Icon from './Icon/Icon';

const StatsCardDashboard = ({
  icon,
  title,
  value,
  trend = 'neutral',
  className,
  iconColor = 'bg-[#0d9488]/10',
  tooltipText,
}) => {
  return (
    <TooltipProvider delayDuration={100}>
      <div className="h-full">
        <div
          className={cn(
            'rounded-lg border bg-white bg-card text-card-foreground shadow-lg transition-all hover:shadow-xl animate-fade-in relative h-full',
            className,
          )}
        >
          {/* Background container to handle overflow without clipping tooltips */}
          <div className="absolute inset-0 overflow-hidden rounded-lg pointer-events-none"></div>
          <div className="flex flex-col h-full space-y-1.5 p-4 md:p-6 relative mt-2">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <p className="text-xs md:text-sm font-medium text-muted-foreground">{title}</p>
                  {tooltipText && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          className="text-slate-400 hover:text-slate-600 focus:outline-none flex items-center justify-center"
                          onClick={(e) => e.preventDefault()}
                        >
                          <Icon name="Information" className="w-5 h-5 md:w-6 md:h-6" />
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
                <p className="text-2xl md:text-3xl font-bold tracking-tight">{value}</p>
              </div>
              <div
                className={cn(
                  'rounded-full w-12 h-12 md:w-14 md:h-14 flex items-center justify-center transition-transform duration-300 hover:scale-110 shrink-0',
                  iconColor,
                )}
              >
                {icon}
              </div>
            </div>
            {trend && (
              <div className="mt-4">
                <div
                  className={cn(
                    'flex items-center text-xs md:text-sm font-medium',
                    trend === 'up' && 'text-green-500',
                    trend === 'down' && 'text-red-500',
                  )}
                >
                  {trend === 'up' && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="w-5 h-5 md:w-6 md:h-6 mr-1"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 17a.75.75 0 01-.75-.75V5.612L5.29 9.77a.75.75 0 01-1.08-1.04l5.25-5.5a.75.75 0 011.08 0l5.25 5.5a.75.75 0 11-1.08 1.04l-3.96-4.158V16.25A.75.75 0 0110 17z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                  {trend === 'down' && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="w-5 h-5 md:w-6 md:h-6 mr-1"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 3a.75.75 0 01.75.75v10.638l3.96-4.158a.75.75 0 111.08 1.04l-5.25 5.5a.75.75 0 01-1.08 0l-5.25-5.5a.75.75 0 111.08-1.04l3.96 4.158V3.75A.75.75 0 0110 3z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}

                  <span>
                    {trend === 'up' && 'Increasing'}
                    {trend === 'down' && 'Decreasing'}
                    {trend === 'neutral' && 'Unchanged'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
};
export default StatsCardDashboard;
