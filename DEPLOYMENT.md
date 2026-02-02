# デスクトップアプリケーションデプロイメントガイド

本アプリケーションをローカルインストール可能なデスクトップアプリケーションとして配布する方法を説明します。

## アーキテクチャ

### ブラウザ版（現状）
- Next.jsのWebアプリケーション
- LocalStorageでデータ保存
- ブラウザで動作

### Electron版（デスクトップアプリ）
- Electronでラップ
- ファイルシステムでデータ保存
- Windows/Mac/Linuxで動作
- インストーラー形式で配布

## 必要な準備

### 1. Electronパッケージのインストール

```bash
npm install --save-dev electron electron-builder concurrently wait-on cross-env
```

### 2. Next.js設定の調整

`next.config.ts`を以下のように更新:

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',  // 静的エクスポートを有効化
  images: {
    unoptimized: true,  // Electron用に画像最適化を無効化
  },
  distDir: 'out',  // 出力ディレクトリ
};

export default nextConfig;
```

### 3. アイコンファイルの準備

以下のアイコンファイルを`public/`ディレクトリに配置:

- **Windows**: `icon.ico` (256x256px)
- **Mac**: `icon.icns` (512x512px)
- **Linux**: `icon.png` (512x512px)

オンラインツールで変換可能:
- https://www.icoconverter.com/
- https://cloudconvert.com/

## 開発環境での実行

### Electronアプリとして起動

```bash
# 開発モード（ホットリロード有効）
npm run electron:dev
```

これにより:
1. Next.js開発サーバーが起動 (http://localhost:3000)
2. Electronウィンドウが自動的に開く
3. コード変更が自動反映される

### ブラウザ版として起動（従来通り）

```bash
npm run dev
```

## インストーラーのビルド

### 全プラットフォーム向けビルド

```bash
npm run dist
```

### プラットフォーム別ビルド

```bash
# Windows用
npm run dist:win

# Mac用
npm run dist:mac

# Linux用
npm run dist:linux
```

### ビルド成果物

ビルドが完了すると、`dist/`ディレクトリに以下のファイルが生成されます:

#### Windows
- `介護事業所 収益シミュレータ Setup 1.0.0.exe` - インストーラー
- ユーザーはこのファイルをダブルクリックしてインストール

#### Mac
- `介護事業所 収益シミュレータ-1.0.0.dmg` - ディスクイメージ
- `介護事業所 収益シミュレータ-1.0.0-mac.zip` - ZIP圧縮版

#### Linux
- `介護事業所 収益シミュレータ-1.0.0.AppImage` - AppImage
- `care-facility-simulator_1.0.0_amd64.deb` - Debian/Ubuntuパッケージ

## データ保存場所

### ブラウザ版
- **場所**: ブラウザのLocalStorage
- **パス**: 開発者ツール > Application > Local Storage

### Electron版
- **Windows**: `C:\Users\<ユーザー名>\AppData\Roaming\care-facility-simulator\data\`
- **Mac**: `~/Library/Application Support/care-facility-simulator/data/`
- **Linux**: `~/.config/care-facility-simulator/data/`

データは以下の形式で保存:
- `care_simulator_conditions.json` - シミュレーション条件
- `care_simulator_results.json` - 計算結果

## ストレージの動作

アプリケーションは実行環境を自動検出します:

1. **Electron環境**: ファイルシステムに保存
2. **ブラウザ環境**: LocalStorageに保存

`lib/electronStorage.ts`が自動的に適切なストレージを使用します。

## 配布方法

### 方法1: 直接ダウンロード
1. ビルドしたインストーラーをWebサイトやクラウドストレージにアップロード
2. ユーザーがダウンロードしてインストール

### 方法2: 自動更新機能
`electron-updater`を使用して自動更新を実装:

```bash
npm install electron-updater
```

`electron/main.js`に追加:

```javascript
const { autoUpdater } = require('electron-updater');

app.whenReady().then(() => {
  autoUpdater.checkForUpdatesAndNotify();
});
```

### 方法3: Windows Storeなど
- Microsoft Store (Windows)
- Mac App Store (Mac)
- Snap Store (Linux)

各ストアの審査とガイドラインに従って申請。

## トラブルシューティング

### ビルドエラー: 「node-gyp」
**解決策**: Visual Studio Build Toolsをインストール (Windows)
```bash
npm install --global windows-build-tools
```

### アイコンが表示されない
**解決策**: アイコンファイルのパスと形式を確認
- Windowsは`.ico`形式
- Macは`.icns`形式

### データが消える
**原因**: Electron環境とブラウザ環境でデータが別々
**解決策**: データエクスポート/インポート機能を実装

### OCRが動作しない
**原因**: Tesseract.jsの言語ファイルがロードできない
**解決策**:
1. 必要な言語ファイルを`public/`に配置
2. Tesseract.jsの設定でローカルパスを指定

```javascript
const worker = await createWorker('jpn', 1, {
  langPath: './lang-data',
  logger: m => console.log(m)
});
```

### PDF出力が失敗する
**原因**: フォントの問題
**解決策**: jsPDFで使用するフォントを事前にロード

## セキュリティ

### CSP (Content Security Policy)
Electron環境では、`electron/main.js`でCSPを設定:

```javascript
session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
  callback({
    responseHeaders: {
      ...details.responseHeaders,
      'Content-Security-Policy': [
        "default-src 'self'; script-src 'self' 'unsafe-inline';"
      ]
    }
  });
});
```

### Node Integration
セキュリティのため、`nodeIntegration: false`に設定済み。
メインプロセスとの通信は`preload.js`の`contextBridge`経由で行う。

## パフォーマンス最適化

### 1. ビルドサイズの削減
```bash
# 不要な依存関係を削除
npm prune --production
```

### 2. アプリ起動速度の向上
- スプラッシュスクリーンを追加
- 遅延ロード（Lazy Loading）を使用

### 3. メモリ使用量の削減
- 使用していないタブのメモリを解放
- 大きなグラフデータをキャッシュ

## 次のステップ

1. **自動更新機能の実装**
   - electron-updaterの導入
   - 更新サーバーのセットアップ

2. **デジタル署名**
   - Windowsコード署名証明書の取得
   - Mac Developer IDの取得

3. **クラッシュレポート**
   - Sentryなどのエラートラッキングツールの導入

4. **アナリティクス**
   - 使用状況の追跡（プライバシーに配慮）

5. **多言語対応**
   - i18nの導入
   - 英語版の作成

## 参考資料

- [Electron公式ドキュメント](https://www.electronjs.org/docs)
- [electron-builder](https://www.electron.build/)
- [Next.js Static Export](https://nextjs.org/docs/app/building-your-application/deploying/static-exports)
- [Electron Security](https://www.electronjs.org/docs/latest/tutorial/security)

## サポート

問題が発生した場合:
1. このREADMEのトラブルシューティングセクションを確認
2. GitHubのIssuesで報告
3. 開発チームに連絡
