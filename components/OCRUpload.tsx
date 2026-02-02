'use client';

import { useState } from 'react';
import { createWorker } from 'tesseract.js';
import { CareLevel } from '@/types';
import { Upload, Loader } from 'lucide-react';

interface OCRUploadProps {
  onDataExtracted: (careLevelData: Record<CareLevel, number>) => void;
}

export default function OCRUpload({ onDataExtracted }: OCRUploadProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // プレビュー表示
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    setIsProcessing(true);
    setProgress(0);

    try {
      // Tesseract.jsワーカーを作成
      const worker = await createWorker('jpn', 1, {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            setProgress(Math.round(m.progress * 100));
          }
        },
      });

      // OCR処理を実行
      const {
        data: { text },
      } = await worker.recognize(file);

      setExtractedText(text);

      // テキストから要介護度データを抽出
      const careLevelData = extractCareLevelData(text);
      onDataExtracted(careLevelData);

      await worker.terminate();
    } catch (error) {
      console.error('OCR processing failed:', error);
      alert('OCR処理に失敗しました。画像を確認してください。');
    } finally {
      setIsProcessing(false);
    }
  };

  // テキストから要介護度データを抽出する関数
  const extractCareLevelData = (text: string): Record<CareLevel, number> => {
    const result: Record<CareLevel, number> = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    // パターンマッチング: 「要介護1: 5人」などの形式を想定
    const patterns = [
      /要介護\s*1[:\s]*(\d+)/i,
      /要介護\s*2[:\s]*(\d+)/i,
      /要介護\s*3[:\s]*(\d+)/i,
      /要介護\s*4[:\s]*(\d+)/i,
      /要介護\s*5[:\s]*(\d+)/i,
    ];

    patterns.forEach((pattern, index) => {
      const match = text.match(pattern);
      if (match) {
        const level = (index + 1) as CareLevel;
        result[level] = parseInt(match[1], 10);
      }
    });

    // 別のパターン: 表形式での記載
    const tablePattern =
      /(\d+)\s*(?:人|名)?\s*(?:要介護|介護度)?\s*([1-5])/gi;
    let match;
    while ((match = tablePattern.exec(text)) !== null) {
      const count = parseInt(match[1], 10);
      const level = parseInt(match[2], 10) as CareLevel;
      if (level >= 1 && level <= 5) {
        result[level] = count;
      }
    }

    return result;
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-bold mb-4">OCR画像アップロード</h3>
      <p className="text-sm text-gray-600 mb-4">
        要介護度別の人数が記載された画像をアップロードしてください。自動的にデータを読み取ります。
      </p>

      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
        <input
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
          id="ocr-file-upload"
          disabled={isProcessing}
        />
        <label
          htmlFor="ocr-file-upload"
          className={`cursor-pointer ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600">
            {isProcessing
              ? 'OCR処理中...'
              : 'クリックして画像をアップロード'}
          </p>
        </label>

        {isProcessing && (
          <div className="mt-4">
            <Loader className="w-6 h-6 mx-auto animate-spin text-blue-500" />
            <p className="text-sm text-gray-500 mt-2">進捗: {progress}%</p>
          </div>
        )}
      </div>

      {previewUrl && (
        <div className="mt-4">
          <h4 className="font-semibold mb-2">プレビュー:</h4>
          <img
            src={previewUrl}
            alt="Preview"
            className="max-w-full h-auto border rounded"
          />
        </div>
      )}

      {extractedText && (
        <div className="mt-4">
          <h4 className="font-semibold mb-2">抽出されたテキスト:</h4>
          <div className="bg-gray-50 p-4 rounded border max-h-40 overflow-y-auto">
            <pre className="text-xs whitespace-pre-wrap">{extractedText}</pre>
          </div>
        </div>
      )}
    </div>
  );
}
