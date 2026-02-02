import { SimulationCondition, CalculationResult } from '@/types';

const STORAGE_KEY_CONDITIONS = 'care_simulator_conditions';
const STORAGE_KEY_RESULTS = 'care_simulator_results';

// シミュレーション条件を保存
export function saveCondition(condition: SimulationCondition): void {
  if (typeof window === 'undefined') return;

  const conditions = getConditions();
  const existingIndex = conditions.findIndex((c) => c.id === condition.id);

  if (existingIndex >= 0) {
    conditions[existingIndex] = condition;
  } else {
    conditions.push(condition);
  }

  localStorage.setItem(STORAGE_KEY_CONDITIONS, JSON.stringify(conditions));
}

// すべてのシミュレーション条件を取得
export function getConditions(): SimulationCondition[] {
  if (typeof window === 'undefined') return [];

  const stored = localStorage.getItem(STORAGE_KEY_CONDITIONS);
  if (!stored) return [];

  try {
    const parsed = JSON.parse(stored);
    return parsed.map((c: any) => ({
      ...c,
      createdAt: new Date(c.createdAt),
      updatedAt: new Date(c.updatedAt),
    }));
  } catch {
    return [];
  }
}

// 特定のシミュレーション条件を取得
export function getCondition(id: string): SimulationCondition | null {
  const conditions = getConditions();
  return conditions.find((c) => c.id === id) || null;
}

// シミュレーション条件を削除
export function deleteCondition(id: string): void {
  if (typeof window === 'undefined') return;

  const conditions = getConditions();
  const filtered = conditions.filter((c) => c.id !== id);
  localStorage.setItem(STORAGE_KEY_CONDITIONS, JSON.stringify(filtered));

  // 関連する結果も削除
  const results = getResults();
  const filteredResults = results.filter((r) => r.conditionId !== id);
  localStorage.setItem(STORAGE_KEY_RESULTS, JSON.stringify(filteredResults));
}

// 計算結果を保存
export function saveResult(result: CalculationResult): void {
  if (typeof window === 'undefined') return;

  const results = getResults();
  const existingIndex = results.findIndex((r) => r.id === result.id);

  if (existingIndex >= 0) {
    results[existingIndex] = result;
  } else {
    results.push(result);
  }

  localStorage.setItem(STORAGE_KEY_RESULTS, JSON.stringify(results));
}

// すべての計算結果を取得
export function getResults(): CalculationResult[] {
  if (typeof window === 'undefined') return [];

  const stored = localStorage.getItem(STORAGE_KEY_RESULTS);
  if (!stored) return [];

  try {
    const parsed = JSON.parse(stored);
    return parsed.map((r: any) => ({
      ...r,
      calculatedAt: new Date(r.calculatedAt),
    }));
  } catch {
    return [];
  }
}

// 特定の条件に対する計算結果を取得
export function getResultsByConditionId(
  conditionId: string
): CalculationResult[] {
  const results = getResults();
  return results.filter((r) => r.conditionId === conditionId);
}

// 計算結果を削除
export function deleteResult(id: string): void {
  if (typeof window === 'undefined') return;

  const results = getResults();
  const filtered = results.filter((r) => r.id !== id);
  localStorage.setItem(STORAGE_KEY_RESULTS, JSON.stringify(filtered));
}

// 計算結果の名前を変更
export function renameResult(id: string, newName: string): void {
  if (typeof window === 'undefined') return;

  const results = getResults();
  const result = results.find((r) => r.id === id);

  if (result) {
    result.conditionName = newName;
    localStorage.setItem(STORAGE_KEY_RESULTS, JSON.stringify(results));
  }
}
