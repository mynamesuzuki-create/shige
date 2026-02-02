import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Electron用に静的エクスポートを有効化（デスクトップアプリとして配布する場合）
  // ブラウザ版として使用する場合は、この行をコメントアウト
  // output: 'export',

  images: {
    unoptimized: true,  // Electron環境では画像最適化を無効化
  },

  // 静的エクスポート時の出力ディレクトリ
  // distDir: 'out',
};

export default nextConfig;
