import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Daily', value: 40, color: '#04865F' },
  { name: 'Weekly', value: 30, color: '#7AC7FF' },
  { name: 'Monthly', value: 20, color: '#8884D8' },
  { name: 'Yearly', value: 20, color: '#FEF9C3' },
];

const RADIAN = Math.PI / 180;
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, value, name }) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  const textColor = name === 'Yearly' ? 'black' : 'white';

  return (
    <g>
      <text
        x={x}
        y={y}
        fill={textColor}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="11"
        fontWeight="600"
      >
        {name}
      </text>
      <text
        x={x}
        y={y + 16}
        fill={textColor}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="11"
        fontWeight="500"
      >
        {value}
      </text>
    </g>
  );
};

const BookingStatusChart = () => {
  return (
    <div className="bg-white border-[0.5px] rounded-[20px] border-gray-200 p-5">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-700">Booking Status</h3>
        <svg
          className="w-5 h-5 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      <div className="h-[13rem]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={renderCustomizedLabel}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default BookingStatusChart;
