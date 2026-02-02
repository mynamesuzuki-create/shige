# ローカル環境でのセットアップ手順

このプロジェクトをダウンロード後、以下の手順でElectronアプリをビルドできます。

## 前提条件
- Node.js 18以上
- npm または yarn
- インターネット接続（初回パッケージインストール時のみ）

## 手順

### 1. リポジトリのクローンまたはダウンロード

```bash
git clone <repository-url>
cd shige
```

### 2. 依存関係のインストール

```bash
# 通常の依存関係
npm install

# Electron関連パッケージ
npm install --save-dev electron electron-builder concurrently wait-on cross-env
```

### 3. 開発モードでの実行

#### ブラウザ版
```bash
npm run dev
# http://localhost:3000 で開く
```

#### Electronアプリ版
```bash
npm run electron:dev
# Electronウィンドウが自動的に開く
```

### 4. インストーラーのビルド

#### Windows用
```bash
npm run dist:win
```
**出力**: `dist/介護事業所 収益シミュレータ Setup 1.0.0.exe`

#### Mac用
```bash
npm run dist:mac
```
**出力**: `dist/介護事業所 収益シミュレータ-1.0.0.dmg`

#### Linux用
```bash
npm run dist:linux
```
**出力**:
- `dist/介護事業所 収益シミュレータ-1.0.0.AppImage`
- `dist/care-facility-simulator_1.0.0_amd64.deb`

### 5. ビルドされたアプリのテスト

インストーラーを実行してアプリをインストールし、動作確認：

1. データの保存/読み込み
2. PDF出力
3. OCR機能
4. グラフ表示
5. 履歴管理と比較機能

## トラブルシューティング

### Electronのインストールが失敗する

**原因**: ネットワークの問題やファイアウォール

**解決策**:
```bash
# キャッシュをクリアして再試行
npm cache clean --force
npm install --save-dev electron
```

### ビルドが失敗する（Windows）

**原因**: Visual Studio Build Toolsが不足

**解決策**:
```bash
npm install --global windows-build-tools
```

### アイコンが表示されない

**原因**: アイコンファイルが不足

**解決策**: 以下のアイコンを準備して`public/`に配置
- `icon.ico` (Windows用, 256x256px)
- `icon.icns` (Mac用, 512x512px)
- `icon.png` (Linux用, 512x512px)

オンラインツールで変換可能:
- https://www.icoconverter.com/
- https://cloudconvert.com/

### Electron APIが未定義エラー

**原因**: プリロードスクリプトが正しく読み込まれていない

**解決策**: `electron/main.js`のpreloadパスを確認:
```javascript
preload: path.join(__dirname, 'preload.js')
```

## ビルド時のオプション

### 開発版ビルド（デバッグ用）
```bash
npm run build
npm run electron
```

### 署名付きビルド（配布用）

#### Windows
1. コード署名証明書を取得
2. 環境変数を設定:
```bash
set CSC_LINK=path/to/certificate.pfx
set CSC_KEY_PASSWORD=your_password
npm run dist:win
```

#### Mac
1. Apple Developer IDを取得
2. Keychainに証明書を追加
3. ビルド:
```bash
npm run dist:mac
```

## データ移行

### LocalStorageからファイルシステムへ

ブラウザ版からElectron版への移行時、データを手動で移行する場合:

1. ブラウザの開発者ツールを開く
2. Application > Local Storage からデータをコピー
3. Electron版のデータディレクトリに`.json`ファイルとして保存

**データディレクトリ**:
- Windows: `C:\Users\<ユーザー名>\AppData\Roaming\care-facility-simulator\data\`
- Mac: `~/Library/Application Support/care-facility-simulator/data/`
- Linux: `~/.config/care-facility-simulator/data/`

## 配布方法

### 方法1: 直接ダウンロード
1. インストーラーをクラウドストレージにアップロード
2. ダウンロードリンクを共有
3. ユーザーがインストール

### 方法2: ストア配布
- **Microsoft Store** (Windows)
- **Mac App Store** (Mac)
- **Snap Store** (Linux)

各ストアの審査基準とガイドラインに従って申請してください。

### 方法3: 自動更新
`electron-updater`を使用した自動更新機能の実装:

1. パッケージをインストール:
```bash
npm install electron-updater
```

2. `electron/main.js`に追加:
```javascript
const { autoUpdater } = require('electron-updater');

app.whenReady().then(() => {
  autoUpdater.checkForUpdatesAndNotify();
});
```

3. 更新サーバーをセットアップ（GitHub Releases推奨）

## パフォーマンス最適化

### ビルドサイズの削減
```bash
# 不要な依存関係を削除
npm prune --production

# asar形式でパッケージング（自動）
# electron-builderがデフォルトで実施
```

### 起動速度の向上
- スプラッシュスクリーンを追加
- 遅延ロード（Lazy Loading）を実装
- V8スナップショットの使用

## セキュリティチェックリスト

- [ ] `nodeIntegration: false` が設定されている
- [ ] `contextIsolation: true` が設定されている
- [ ] プリロードスクリプトで`contextBridge`を使用
- [ ] CSP（Content Security Policy）を設定
- [ ] 外部URLの読み込みを制限
- [ ] ユーザー入力のサニタイゼーション

## サポート

問題が発生した場合:
1. `DEPLOYMENT.md`のトラブルシューティングを確認
2. GitHubのIssuesで報告
3. 開発チームに連絡

## 参考資料

- [Electron公式ドキュメント](https://www.electronjs.org/docs)
- [electron-builder](https://www.electron.build/)
- [Next.js Static Export](https://nextjs.org/docs/app/building-your-application/deploying/static-exports)
