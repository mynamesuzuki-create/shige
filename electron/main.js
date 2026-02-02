// Electronメインプロセス
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { promisify } = require('util');

const writeFile = promisify(fs.writeFile);
const readFile = promisify(fs.readFile);
const mkdir = promisify(fs.mkdir);

let mainWindow;

// ユーザーデータディレクトリのパスを取得
const userDataPath = app.getPath('userData');
const dataPath = path.join(userDataPath, 'data');

// データディレクトリが存在しない場合は作成
if (!fs.existsSync(dataPath)) {
  fs.mkdirSync(dataPath, { recursive: true });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    icon: path.join(__dirname, '../public/icon.png'),
  });

  // 開発環境ではlocalhost、本番環境ではビルド済みファイルを読み込む
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../out/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// ファイルシステムベースのストレージAPI
// LocalStorageの代わりに使用

// データを保存
ipcMain.handle('save-data', async (event, key, data) => {
  try {
    const filePath = path.join(dataPath, `${key}.json`);
    await writeFile(filePath, JSON.stringify(data), 'utf8');
    return { success: true };
  } catch (error) {
    console.error('Failed to save data:', error);
    return { success: false, error: error.message };
  }
});

// データを読み込み
ipcMain.handle('load-data', async (event, key) => {
  try {
    const filePath = path.join(dataPath, `${key}.json`);
    if (!fs.existsSync(filePath)) {
      return { success: true, data: null };
    }
    const data = await readFile(filePath, 'utf8');
    return { success: true, data: JSON.parse(data) };
  } catch (error) {
    console.error('Failed to load data:', error);
    return { success: false, error: error.message };
  }
});

// データを削除
ipcMain.handle('delete-data', async (event, key) => {
  try {
    const filePath = path.join(dataPath, `${key}.json`);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    return { success: true };
  } catch (error) {
    console.error('Failed to delete data:', error);
    return { success: false, error: error.message };
  }
});

// アプリケーション情報を取得
ipcMain.handle('get-app-info', async () => {
  return {
    version: app.getVersion(),
    name: app.getName(),
    userDataPath: userDataPath,
  };
});
