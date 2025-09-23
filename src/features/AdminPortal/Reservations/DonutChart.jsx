import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const DonutChart = ({
  title,
  value,
  currency,
  primaryLabel,
  primaryPercentage,
  secondaryLabel,
  secondaryPercentage,
  primaryColor = '#059669',
  secondaryColor = '#dcfce7',
  icon,
  valueUnit = '',
}) => {
  const data = [
    { name: primaryLabel, value: primaryPercentage, color: primaryColor },
    { name: secondaryLabel, value: secondaryPercentage, color: secondaryColor },
  ];

  return (
    <div className="bg-white border-[0.5px] rounded-[20px] border-gray-200 p-5">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-700">{title}</h3>
        {icon && <div className="text-gray-400">{icon}</div>}
      </div>

      <div className="relative h-48 flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={80}
              paddingAngle={0}
              cornerRadius={50}
              dataKey="value"
              startAngle={90}
              endAngle={450}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-center">
            <div className="text-xs text-gray-500 mb-1">{title}</div>
            <div className="text-xl font-bold text-gray-900">
              {currency && <span className="text-base">₹ </span>}
              {value}
              {valueUnit}
            </div>
            {currency && (
              <div className="text-xs text-gray-500 mt-1 flex items-center">
                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center space-x-6 mt-4">
        <div className="flex items-center">
          <div
            className={`w-3 h-3 rounded-full mr-2`}
            style={{ backgroundColor: primaryColor }}
          ></div>
          <span className="text-sm text-gray-600">
            {primaryLabel} {primaryPercentage}%
          </span>
        </div>
        <div className="flex items-center">
          <div
            className={`w-3 h-3 rounded-full mr-2`}
            style={{ backgroundColor: secondaryColor }}
          ></div>
          <span className="text-sm text-gray-600">
            {secondaryLabel} {secondaryPercentage}%
          </span>
        </div>
      </div>
    </div>
  );
};

export default DonutChart;
