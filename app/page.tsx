'use client';

import { useState, useEffect } from 'react';
import SimulationForm from '@/components/SimulationForm';
import ResultDisplay from '@/components/ResultDisplay';
import ComparisonView from '@/components/ComparisonView';
import {
  SimulationCondition,
  CalculationResult,
  ComparisonResult,
} from '@/types';
import { calculateRevenue, compareResults } from '@/lib/calculator';
import {
  saveCondition,
  saveResult,
  getResults,
  renameResult,
  deleteResult,
} from '@/lib/storage';
import { generatePDF } from '@/lib/pdfGenerator';
import { FileText, History, GitCompare, Download } from 'lucide-react';

export default function Home() {
  const [currentCondition, setCurrentCondition] =
    useState<SimulationCondition | null>(null);
  const [currentResult, setCurrentResult] = useState<CalculationResult | null>(
    null
  );
  const [savedResults, setSavedResults] = useState<CalculationResult[]>([]);
  const [activeTab, setActiveTab] = useState<
    'simulation' | 'result' | 'history' | 'comparison'
  >('simulation');
  const [comparisonResult, setComparisonResult] =
    useState<ComparisonResult | null>(null);
  const [selectedResultsForComparison, setSelectedResultsForComparison] =
    useState<[string | null, string | null]>([null, null]);

  useEffect(() => {
    // 初回ロード時に履歴を取得
    const loadResults = async () => {
      const results = await getResults();
      setSavedResults(results);
    };
    loadResults();
  }, []);

  const handleSimulationSubmit = async (condition: SimulationCondition) => {
    setCurrentCondition(condition);
    const result = calculateRevenue(condition);
    setCurrentResult(result);

    // 保存
    await saveCondition(condition);
    await saveResult(result);
    const results = await getResults();
    setSavedResults(results);

    // 結果タブに切り替え
    setActiveTab('result');
  };

  const handleResultRename = async (resultId: string, newName: string) => {
    await renameResult(resultId, newName);
    const results = await getResults();
    setSavedResults(results);
    if (currentResult && currentResult.id === resultId) {
      setCurrentResult({ ...currentResult, conditionName: newName });
    }
  };

  const handleResultDelete = async (resultId: string) => {
    await deleteResult(resultId);
    const results = await getResults();
    setSavedResults(results);
    if (currentResult && currentResult.id === resultId) {
      setCurrentResult(null);
    }
  };

  const handleCompare = () => {
    const [id1, id2] = selectedResultsForComparison;
    if (!id1 || !id2) {
      alert('比較する2つの結果を選択してください');
      return;
    }

    const result1 = savedResults.find((r) => r.id === id1);
    const result2 = savedResults.find((r) => r.id === id2);

    if (result1 && result2) {
      const comparison = compareResults(result1, result2);
      setComparisonResult(comparison);
      setActiveTab('comparison');
    }
  };

  const handleExportPDF = async () => {
    if (!currentCondition || !currentResult) {
      alert('計算結果がありません');
      return;
    }

    try {
      await generatePDF(currentCondition, currentResult);
    } catch (error) {
      console.error('PDF generation failed:', error);
      alert('PDF生成に失敗しました');
    }
  };

  const selectResultForComparison = (resultId: string, position: 0 | 1) => {
    const newSelection: [string | null, string | null] = [
      ...selectedResultsForComparison,
    ];
    newSelection[position] = resultId;
    setSelectedResultsForComparison(newSelection);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900">
            介護事業所 収益シミュレータ
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            特別養護老人ホーム向け介護報酬計算ツール
          </p>
        </div>
      </header>

      {/* タブナビゲーション */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('simulation')}
              className={`${
                activeTab === 'simulation'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
            >
              <FileText className="w-4 h-4 mr-2" />
              シミュレーション
            </button>
            <button
              onClick={() => setActiveTab('result')}
              disabled={!currentResult}
              className={`${
                activeTab === 'result'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <Download className="w-4 h-4 mr-2" />
              計算結果
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`${
                activeTab === 'history'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
            >
              <History className="w-4 h-4 mr-2" />
              履歴
            </button>
            <button
              onClick={() => setActiveTab('comparison')}
              disabled={!comparisonResult}
              className={`${
                activeTab === 'comparison'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <GitCompare className="w-4 h-4 mr-2" />
              比較
            </button>
          </nav>
        </div>
      </div>

      {/* メインコンテンツ */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'simulation' && (
          <SimulationForm
            onSubmit={handleSimulationSubmit}
            initialCondition={currentCondition || undefined}
          />
        )}

        {activeTab === 'result' && currentResult && (
          <div>
            <div className="mb-6 flex justify-end">
              <button
                onClick={handleExportPDF}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center"
              >
                <Download className="w-4 h-4 mr-2" />
                PDFエクスポート
              </button>
            </div>
            <div id="result-display">
              <ResultDisplay result={currentResult} />
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4">シミュレーション履歴</h2>

            {savedResults.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                まだシミュレーション履歴がありません
              </p>
            ) : (
              <div>
                <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-semibold mb-2">比較対象を選択</h3>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        比較元
                      </label>
                      <select
                        value={selectedResultsForComparison[0] || ''}
                        onChange={(e) =>
                          selectResultForComparison(e.target.value, 0)
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      >
                        <option value="">選択してください</option>
                        {savedResults.map((result) => (
                          <option key={result.id} value={result.id}>
                            {result.conditionName} -{' '}
                            {new Date(result.calculatedAt).toLocaleString()}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        比較先
                      </label>
                      <select
                        value={selectedResultsForComparison[1] || ''}
                        onChange={(e) =>
                          selectResultForComparison(e.target.value, 1)
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      >
                        <option value="">選択してください</option>
                        {savedResults.map((result) => (
                          <option key={result.id} value={result.id}>
                            {result.conditionName} -{' '}
                            {new Date(result.calculatedAt).toLocaleString()}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button
                    onClick={handleCompare}
                    disabled={
                      !selectedResultsForComparison[0] ||
                      !selectedResultsForComparison[1]
                    }
                    className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    比較を実行
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          名称
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          計算日時
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          月間収益合計
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          操作
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {savedResults.map((result) => (
                        <tr key={result.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <input
                              type="text"
                              defaultValue={result.conditionName}
                              onBlur={(e) =>
                                handleResultRename(result.id, e.target.value)
                              }
                              className="border-none focus:ring-1 focus:ring-blue-500 rounded px-2 py-1"
                            />
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(result.calculatedAt).toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right font-semibold">
                            {result.monthlyRevenue.total.toLocaleString()}円
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            <button
                              onClick={() => {
                                setCurrentResult(result);
                                setActiveTab('result');
                              }}
                              className="text-blue-600 hover:text-blue-900 mr-4"
                            >
                              表示
                            </button>
                            <button
                              onClick={() => handleResultDelete(result.id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              削除
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'comparison' && comparisonResult && (
          <ComparisonView comparison={comparisonResult} />
        )}
      </main>
    </div>
  );
}
