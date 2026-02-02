import { SimulationCondition, CalculationResult } from '@/types';
import { saveToStorage, loadFromStorage } from './electronStorage';

const STORAGE_KEY_CONDITIONS = 'care_simulator_conditions';
const STORAGE_KEY_RESULTS = 'care_simulator_results';

// シミュレーション条件を保存
export async function saveCondition(condition: SimulationCondition): Promise<void> {
  const conditions = await getConditions();
  const existingIndex = conditions.findIndex((c) => c.id === condition.id);

  if (existingIndex >= 0) {
    conditions[existingIndex] = condition;
  } else {
    conditions.push(condition);
  }

  await saveToStorage(STORAGE_KEY_CONDITIONS, conditions);
}

// すべてのシミュレーション条件を取得
export async function getConditions(): Promise<SimulationCondition[]> {
  const stored = await loadFromStorage<any[]>(STORAGE_KEY_CONDITIONS);
  if (!stored) return [];

  try {
    return stored.map((c: any) => ({
      ...c,
      createdAt: new Date(c.createdAt),
      updatedAt: new Date(c.updatedAt),
    }));
  } catch {
    return [];
  }
}

// 特定のシミュレーション条件を取得
export async function getCondition(id: string): Promise<SimulationCondition | null> {
  const conditions = await getConditions();
  return conditions.find((c) => c.id === id) || null;
}

// シミュレーション条件を削除
export async function deleteCondition(id: string): Promise<void> {
  const conditions = await getConditions();
  const filtered = conditions.filter((c) => c.id !== id);
  await saveToStorage(STORAGE_KEY_CONDITIONS, filtered);

  // 関連する結果も削除
  const results = await getResults();
  const filteredResults = results.filter((r) => r.conditionId !== id);
  await saveToStorage(STORAGE_KEY_RESULTS, filteredResults);
}

// 計算結果を保存
export async function saveResult(result: CalculationResult): Promise<void> {
  const results = await getResults();
  const existingIndex = results.findIndex((r) => r.id === result.id);

  if (existingIndex >= 0) {
    results[existingIndex] = result;
  } else {
    results.push(result);
  }

  await saveToStorage(STORAGE_KEY_RESULTS, results);
}

// すべての計算結果を取得
export async function getResults(): Promise<CalculationResult[]> {
  const stored = await loadFromStorage<any[]>(STORAGE_KEY_RESULTS);
  if (!stored) return [];

  try {
    return stored.map((r: any) => ({
      ...r,
      calculatedAt: new Date(r.calculatedAt),
    }));
  } catch {
    return [];
  }
}

// 特定の条件に対する計算結果を取得
export async function getResultsByConditionId(
  conditionId: string
): Promise<CalculationResult[]> {
  const results = await getResults();
  return results.filter((r) => r.conditionId === conditionId);
}

// 計算結果を削除
export async function deleteResult(id: string): Promise<void> {
  const results = await getResults();
  const filtered = results.filter((r) => r.id !== id);
  await saveToStorage(STORAGE_KEY_RESULTS, filtered);
}

// 計算結果の名前を変更
export async function renameResult(id: string, newName: string): Promise<void> {
  const results = await getResults();
  const result = results.find((r) => r.id === id);

  if (result) {
    result.conditionName = newName;
    await saveToStorage(STORAGE_KEY_RESULTS, results);
  }
}
