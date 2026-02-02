'use client';

import { CalculationResult } from '@/types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface ResultDisplayProps {
  result: CalculationResult;
}

const COLORS = [
  '#0088FE',
  '#00C49F',
  '#FFBB28',
  '#FF8042',
  '#8884D8',
  '#82CA9D',
];

export default function ResultDisplay({ result }: ResultDisplayProps) {
  const revenueData = [
    {
      name: '基本報酬',
      金額: result.monthlyRevenue.basicRemuneration,
    },
    {
      name: '加算',
      金額: result.monthlyRevenue.additions,
    },
    {
      name: '処遇改善',
      金額: result.monthlyRevenue.treatmentImprovement,
    },
    {
      name: '特定処遇改善',
      金額: result.monthlyRevenue.specificTreatmentImprovement,
    },
    {
      name: 'ベースアップ',
      金額: result.monthlyRevenue.baseUpSupport,
    },
    {
      name: '処遇改善支援金',
      金額: result.monthlyRevenue.treatmentImprovementSupport,
    },
  ];

  const pieData = revenueData
    .filter((item) => item.金額 > 0)
    .map((item) => ({
      name: item.name,
      value: item.金額,
    }));

  const roomTypeData = Object.entries(
    result.breakdown.basicRemunerationByRoomType
  ).map(([type, amount]) => ({
    name:
      type === 'multi_bed'
        ? '多床室'
        : type === 'private'
          ? '個室'
          : 'ユニット型',
    金額: amount,
  }));

  const careLevelData = Object.entries(
    result.breakdown.basicRemunerationByCareLevel
  )
    .filter(([_, amount]) => amount > 0)
    .map(([level, amount]) => ({
      name: `要介護${level}`,
      金額: amount,
    }));

  return (
    <div className="space-y-6">
      {/* 合計収益 */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-lg">
        <h2 className="text-xl font-bold mb-2">月間収益合計</h2>
        <p className="text-4xl font-bold">
          {result.monthlyRevenue.total.toLocaleString()}円
        </p>
        <p className="text-sm mt-2 opacity-90">
          計算日時: {new Date(result.calculatedAt).toLocaleString()}
        </p>
      </div>

      {/* 収益内訳（棒グラフ） */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4">収益内訳</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={revenueData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip
              formatter={(value) => value ? `${Number(value).toLocaleString()}円` : '0円'}
            />
            <Legend />
            <Bar dataKey="金額" fill="#0088FE" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* 収益構成（円グラフ） */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4">収益構成</h3>
        <ResponsiveContainer width="100%" height={400}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={true}
              label={(entry) =>
                `${entry.name}: ${((entry.value / result.monthlyRevenue.total) * 100).toFixed(1)}%`
              }
              outerRadius={120}
              fill="#8884d8"
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => value ? `${Number(value).toLocaleString()}円` : '0円'}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* 居室区分別基本報酬 */}
      {roomTypeData.some((d) => d.金額 > 0) && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-bold mb-4">居室区分別基本報酬</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={roomTypeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip
                formatter={(value) => value ? `${Number(value).toLocaleString()}円` : '0円'}
              />
              <Legend />
              <Bar dataKey="金額" fill="#00C49F" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* 要介護度別基本報酬 */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4">要介護度別基本報酬</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={careLevelData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip
              formatter={(value) => value ? `${Number(value).toLocaleString()}円` : '0円'}
            />
            <Legend />
            <Bar dataKey="金額" fill="#FFBB28" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* 詳細内訳テーブル */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4">詳細内訳</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  項目
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  金額
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <tr>
                <td className="px-6 py-4 whitespace-nowrap font-semibold">
                  基本報酬
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result.monthlyRevenue.basicRemuneration.toLocaleString()}円
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap font-semibold">
                  加算合計
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result.monthlyRevenue.additions.toLocaleString()}円
                </td>
              </tr>
              {result.breakdown.additionDetails.map((addition, index) => (
                <tr key={index} className="bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap pl-12 text-sm">
                    {addition.additionName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                    {addition.amount.toLocaleString()}円
                  </td>
                </tr>
              ))}
              <tr>
                <td className="px-6 py-4 whitespace-nowrap font-semibold">
                  処遇改善加算
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result.monthlyRevenue.treatmentImprovement.toLocaleString()}
                  円
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap font-semibold">
                  特定処遇改善加算
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result.monthlyRevenue.specificTreatmentImprovement.toLocaleString()}
                  円
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap font-semibold">
                  ベースアップ等支援加算
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result.monthlyRevenue.baseUpSupport.toLocaleString()}円
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap font-semibold">
                  処遇改善支援金（令和8年6月）
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result.monthlyRevenue.treatmentImprovementSupport.toLocaleString()}
                  円
                </td>
              </tr>
              <tr className="bg-blue-50 font-bold">
                <td className="px-6 py-4 whitespace-nowrap">合計</td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result.monthlyRevenue.total.toLocaleString()}円
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
