// Electron環境でのファイルベースストレージ
// ブラウザ環境ではLocalStorageを使用

interface ElectronAPI {
  saveData: (key: string, data: any) => Promise<{ success: boolean; error?: string }>;
  loadData: (key: string) => Promise<{ success: boolean; data: any; error?: string }>;
  deleteData: (key: string) => Promise<{ success: boolean; error?: string }>;
  getAppInfo: () => Promise<{ version: string; name: string; userDataPath: string }>;
  isElectron: boolean;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

// Electron環境かどうかを判定
function isElectronEnvironment(): boolean {
  return typeof window !== 'undefined' && window.electronAPI?.isElectron === true;
}

// データを保存
export async function saveToStorage(key: string, data: any): Promise<void> {
  if (isElectronEnvironment() && window.electronAPI) {
    // Electron環境: ファイルシステムに保存
    const result = await window.electronAPI.saveData(key, data);
    if (!result.success) {
      throw new Error(`Failed to save data: ${result.error}`);
    }
  } else {
    // ブラウザ環境: LocalStorageに保存
    if (typeof window !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(data));
    }
  }
}

// データを読み込み
export async function loadFromStorage<T>(key: string): Promise<T | null> {
  if (isElectronEnvironment() && window.electronAPI) {
    // Electron環境: ファイルシステムから読み込み
    const result = await window.electronAPI.loadData(key);
    if (!result.success) {
      throw new Error(`Failed to load data: ${result.error}`);
    }
    return result.data as T | null;
  } else {
    // ブラウザ環境: LocalStorageから読み込み
    if (typeof window === 'undefined') return null;

    const stored = localStorage.getItem(key);
    if (!stored) return null;

    try {
      return JSON.parse(stored) as T;
    } catch {
      return null;
    }
  }
}

// データを削除
export async function deleteFromStorage(key: string): Promise<void> {
  if (isElectronEnvironment() && window.electronAPI) {
    // Electron環境: ファイルシステムから削除
    const result = await window.electronAPI.deleteData(key);
    if (!result.success) {
      throw new Error(`Failed to delete data: ${result.error}`);
    }
  } else {
    // ブラウザ環境: LocalStorageから削除
    if (typeof window !== 'undefined') {
      localStorage.removeItem(key);
    }
  }
}

// アプリケーション情報を取得
export async function getAppInfo(): Promise<{
  version: string;
  name: string;
  environment: 'electron' | 'browser';
}> {
  if (isElectronEnvironment() && window.electronAPI) {
    const info = await window.electronAPI.getAppInfo();
    return {
      ...info,
      environment: 'electron' as const,
    };
  } else {
    return {
      version: '1.0.0',
      name: '介護事業所 収益シミュレータ',
      environment: 'browser' as const,
    };
  }
}
