# クイックスタートガイド

## 最速で動かす方法

### ブラウザ版（5分で起動）

```bash
# 1. 依存関係をインストール
npm install

# 2. 開発サーバーを起動
npm run dev

# 3. ブラウザで開く
# http://localhost:3000
```

**これだけで動作します！**

### デスクトップアプリ版（15分でビルド）

```bash
# 1. 依存関係をインストール
npm install

# 2. Electron関連パッケージをインストール
npm install --save-dev electron electron-builder concurrently wait-on cross-env

# 3. 開発モードで起動
npm run electron:dev

# または、インストーラーをビルド
npm run dist:win   # Windows
npm run dist:mac   # Mac
npm run dist:linux # Linux
```

## どちらを選ぶべき？

### ブラウザ版を選ぶ場合
- ✅ すぐに試したい
- ✅ Webサーバーにデプロイしたい
- ✅ 複数デバイスで使いたい
- ❌ オフラインでは使えない
- ❌ データはブラウザに保存される

### デスクトップアプリ版を選ぶ場合
- ✅ オフラインで使いたい
- ✅ データをファイルとして保存したい
- ✅ 配布用インストーラーが欲しい
- ✅ 自動更新機能が欲しい
- ❌ 初回セットアップに時間がかかる

## 動作確認

### 1. シミュレーション実行
1. 施設名を入力
2. 居室情報を設定
3. 加算を選択
4. 「計算実行」ボタンをクリック

### 2. 結果の確認
- グラフで収益構成を確認
- 詳細テーブルで内訳を確認
- PDFエクスポートで保存

### 3. 履歴管理
- 複数のシミュレーションを保存
- 過去の結果を比較
- 名前を変更して管理

## よくある質問

### Q: Electronのインストールが失敗する
**A**: ネットワークまたはファイアウォールの問題です。
```bash
npm cache clean --force
npm install --save-dev electron --verbose
```

### Q: データはどこに保存される？
**A**:
- **ブラウザ版**: LocalStorage
- **デスクトップ版**:
  - Windows: `C:\Users\<ユーザー名>\AppData\Roaming\care-facility-simulator\data\`
  - Mac: `~/Library/Application Support/care-facility-simulator/data/`
  - Linux: `~/.config/care-facility-simulator/data/`

### Q: インストーラーのサイズは？
**A**: 約150-200MB（Electronランタイムを含む）

### Q: 自動更新は可能？
**A**: はい。electron-updaterで実装できます。詳細はSETUP.mdを参照。

### Q: 既存データを移行できる？
**A**: はい。LocalStorageからファイルへの移行方法はSETUP.mdを参照。

### Q: オフラインで動作する？
**A**:
- ブラウザ版: × (要インターネット接続)
- デスクトップ版: ○ (完全オフライン動作)

## トラブルシューティング

### ビルドエラー
```bash
# TypeScriptエラー
npm run lint

# キャッシュクリア
rm -rf .next node_modules
npm install
npm run build
```

### Electronが起動しない
```bash
# 環境変数を確認
echo $NODE_ENV

# クリーンインストール
rm -rf node_modules
npm install
npm run electron:dev
```

## 次のステップ

1. [DEPLOYMENT.md](DEPLOYMENT.md) - 詳細なデプロイメントガイド
2. [SETUP.md](SETUP.md) - 完全なセットアップ手順
3. [README.md](README.md) - 機能の詳細説明

## サポート

- GitHub Issues: バグ報告・機能リクエスト
- ドキュメント: 詳細な使用方法
- 開発チーム: 技術的な質問
