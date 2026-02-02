'use client';

import { ComparisonResult } from '@/types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { ArrowUp, ArrowDown, Minus } from 'lucide-react';

interface ComparisonViewProps {
  comparison: ComparisonResult;
}

export default function ComparisonView({ comparison }: ComparisonViewProps) {
  const { result1, result2, difference } = comparison;

  const comparisonData = [
    {
      項目: '基本報酬',
      [result1.conditionName]: result1.monthlyRevenue.basicRemuneration,
      [result2.conditionName]: result2.monthlyRevenue.basicRemuneration,
    },
    {
      項目: '加算',
      [result1.conditionName]: result1.monthlyRevenue.additions,
      [result2.conditionName]: result2.monthlyRevenue.additions,
    },
    {
      項目: '処遇改善',
      [result1.conditionName]: result1.monthlyRevenue.treatmentImprovement,
      [result2.conditionName]: result2.monthlyRevenue.treatmentImprovement,
    },
    {
      項目: '特定処遇改善',
      [result1.conditionName]:
        result1.monthlyRevenue.specificTreatmentImprovement,
      [result2.conditionName]:
        result2.monthlyRevenue.specificTreatmentImprovement,
    },
    {
      項目: 'ベースアップ',
      [result1.conditionName]: result1.monthlyRevenue.baseUpSupport,
      [result2.conditionName]: result2.monthlyRevenue.baseUpSupport,
    },
    {
      項目: '処遇改善支援金',
      [result1.conditionName]:
        result1.monthlyRevenue.treatmentImprovementSupport,
      [result2.conditionName]:
        result2.monthlyRevenue.treatmentImprovementSupport,
    },
  ];

  const DifferenceIndicator = ({ value }: { value: number }) => {
    if (value > 0) {
      return (
        <div className="flex items-center text-green-600">
          <ArrowUp className="w-4 h-4 mr-1" />
          <span>+{value.toLocaleString()}円</span>
        </div>
      );
    } else if (value < 0) {
      return (
        <div className="flex items-center text-red-600">
          <ArrowDown className="w-4 h-4 mr-1" />
          <span>{value.toLocaleString()}円</span>
        </div>
      );
    }
    return (
      <div className="flex items-center text-gray-500">
        <Minus className="w-4 h-4 mr-1" />
        <span>変更なし</span>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* サマリー */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm text-gray-500 mb-2">{result1.conditionName}</h3>
          <p className="text-2xl font-bold">
            {result1.monthlyRevenue.total.toLocaleString()}円
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow flex items-center justify-center">
          <div className="text-center">
            <DifferenceIndicator value={difference.total} />
            <p className="text-sm text-gray-500 mt-2">
              {difference.percentageChange > 0 ? '+' : ''}
              {difference.percentageChange.toFixed(2)}%
            </p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm text-gray-500 mb-2">{result2.conditionName}</h3>
          <p className="text-2xl font-bold">
            {result2.monthlyRevenue.total.toLocaleString()}円
          </p>
        </div>
      </div>

      {/* 比較グラフ */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4">項目別比較</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={comparisonData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="項目" angle={-45} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip
              formatter={(value) => value ? `${Number(value).toLocaleString()}円` : '0円'}
            />
            <Legend />
            <Bar dataKey={result1.conditionName} fill="#0088FE" />
            <Bar dataKey={result2.conditionName} fill="#00C49F" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* 詳細比較表 */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4">詳細比較</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  項目
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {result1.conditionName}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {result2.conditionName}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  差分
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <tr>
                <td className="px-6 py-4 whitespace-nowrap font-semibold">
                  基本報酬
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result1.monthlyRevenue.basicRemuneration.toLocaleString()}円
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result2.monthlyRevenue.basicRemuneration.toLocaleString()}円
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <DifferenceIndicator value={difference.basicRemuneration} />
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap font-semibold">
                  加算
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result1.monthlyRevenue.additions.toLocaleString()}円
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result2.monthlyRevenue.additions.toLocaleString()}円
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <DifferenceIndicator value={difference.additions} />
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap font-semibold">
                  処遇改善加算
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result1.monthlyRevenue.treatmentImprovement.toLocaleString()}
                  円
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result2.monthlyRevenue.treatmentImprovement.toLocaleString()}
                  円
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <DifferenceIndicator value={difference.treatmentImprovement} />
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap font-semibold">
                  特定処遇改善加算
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result1.monthlyRevenue.specificTreatmentImprovement.toLocaleString()}
                  円
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result2.monthlyRevenue.specificTreatmentImprovement.toLocaleString()}
                  円
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <DifferenceIndicator
                    value={difference.specificTreatmentImprovement}
                  />
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap font-semibold">
                  ベースアップ等支援加算
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result1.monthlyRevenue.baseUpSupport.toLocaleString()}円
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result2.monthlyRevenue.baseUpSupport.toLocaleString()}円
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <DifferenceIndicator value={difference.baseUpSupport} />
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap font-semibold">
                  処遇改善支援金
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result1.monthlyRevenue.treatmentImprovementSupport.toLocaleString()}
                  円
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result2.monthlyRevenue.treatmentImprovementSupport.toLocaleString()}
                  円
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <DifferenceIndicator
                    value={difference.treatmentImprovementSupport}
                  />
                </td>
              </tr>
              <tr className="bg-blue-50 font-bold">
                <td className="px-6 py-4 whitespace-nowrap">合計</td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result1.monthlyRevenue.total.toLocaleString()}円
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  {result2.monthlyRevenue.total.toLocaleString()}円
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <DifferenceIndicator value={difference.total} />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
