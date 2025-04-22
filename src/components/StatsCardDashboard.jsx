import { cn } from "@/lib/utils";

const StatsCardDashboard = ({
  icon,
  title,
  value,
  trend = "neutral",
  className,
  iconColor = "bg-primary/10",
}) => {
  return (
    <div>
      <div className="rounded-lg border  bg-white bg-card text-card-foreground overflow-hidden shadow-lg transition-all hover:shadow-xl animate-fade-in">
        <div className="flex flex-col space-y-1.5 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">
                {title}
              </p>
              <h3 className="text-3xl font-bold tracking-tight">{value}</h3>
            </div>
            <div
              className={cn(
                "rounded-full p-3 transition-transform duration-300 hover:scale-110",
                iconColor
              )}
            >
              {icon}
            </div>
          </div>
          {trend && (
            <div className="mt-4">
              <div
                className={cn(
                  "flex items-center text-xs font-medium",
                  trend === "up" && "text-emerald-500",
                  trend === "down" && "text-rose-500"
                )}
              >
                {trend === "up" && (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="w-4 h-4 mr-1"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 17a.75.75 0 01-.75-.75V5.612L5.29 9.77a.75.75 0 01-1.08-1.04l5.25-5.5a.75.75 0 011.08 0l5.25 5.5a.75.75 0 11-1.08 1.04l-3.96-4.158V16.25A.75.75 0 0110 17z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
                {trend === "down" && (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="w-4 h-4 mr-1"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 3a.75.75 0 01.75.75v10.638l3.96-4.158a.75.75 0 111.08 1.04l-5.25 5.5a.75.75 0 01-1.08 0l-5.25-5.5a.75.75 0 111.08-1.04l3.96 4.158V3.75A.75.75 0 0110 3z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}

                <span>
                  {trend === "up" && "Increasing"}
                  {trend === "down" && "Decreasing"}
                  {trend === "neutral" && "Unchanged"}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default StatsCardDashboard;
