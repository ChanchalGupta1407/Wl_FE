import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const CreditScoreChart = () => {
  const score = 821;
  const maxScore = 900;
  const percentage = (score / maxScore) * 100;

  const data = [
    { name: 'Score', value: percentage, color: '#059669' },
    { name: 'Remaining', value: 100 - percentage, color: '#8b5cf6' },
  ];

  return (
    <div className="bg-white border-[0.5px] rounded-[20px] border-gray-200 p-5">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-700">Credit score</h3>
        <div className="text-gray-400">₹</div>
      </div>

      <div className="relative h-64 flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={75}
              cornerRadius={50}
              outerRadius={90}
              paddingAngle={0}
              dataKey="value"
              startAngle={180}
              endAngle={0}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-center">
            <div className="text-4xl font-bold text-gray-900 mb-2">{score}</div>
            <div className="text-sm text-gray-600">Your credit score is</div>
            <div className="text-xs text-gray-500 mt-1">Updated June 03, 2025</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreditScoreChart;
