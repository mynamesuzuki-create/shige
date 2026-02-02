// Electronプリロードスクリプト
// レンダラープロセスとメインプロセス間の安全な通信を提供

const { contextBridge, ipcRenderer } = require('electron');

// レンダラープロセスに安全なAPIを公開
contextBridge.exposeInMainWorld('electronAPI', {
  // データ保存
  saveData: (key, data) => ipcRenderer.invoke('save-data', key, data),

  // データ読み込み
  loadData: (key) => ipcRenderer.invoke('load-data', key),

  // データ削除
  deleteData: (key) => ipcRenderer.invoke('delete-data', key),

  // アプリケーション情報取得
  getAppInfo: () => ipcRenderer.invoke('get-app-info'),

  // Electron環境かどうかを判定
  isElectron: true,
});
