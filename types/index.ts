// 居室区分
export type RoomType =
  | 'multi_bed' // 多床室
  | 'private' // 個室
  | 'unit'; // ユニット型個室

// 要介護度
export type CareLevel = 1 | 2 | 3 | 4 | 5;

// 居室区分別の定員と利用者数
export interface RoomCapacity {
  roomType: RoomType;
  capacity: number; // 定員
  currentUsers: number; // 現在の利用者数
  careLevelDistribution: Record<CareLevel, number>; // 要介護度別の人数
}

// 加算の種類
export interface Addition {
  id: string;
  name: string;
  enabled: boolean;
  category: 'service' | 'staff_treatment' | 'care_quality' | 'facility';
  calculationType: 'per_person' | 'facility_wide' | 'percentage';
  value?: number; // 単位数または率
  linkedToOccupancy?: boolean; // 稼働率と連動するか
}

// 処遇改善加算の種類
export interface TreatmentImprovementAddition {
  // 介護職員処遇改善加算
  treatmentImprovement: {
    enabled: boolean;
    grade: 1 | 2 | 3 | 4 | 5; // 加算I〜V
  };
  // 介護職員等特定処遇改善加算
  specificTreatmentImprovement: {
    enabled: boolean;
    grade: 1 | 2; // 加算I、II
  };
  // 介護職員等ベースアップ等支援加算
  baseUpSupport: {
    enabled: boolean;
  };
  // 処遇改善支援金（令和8年6月改定）
  treatmentImprovementSupport: {
    enabled: boolean;
    amount?: number; // 支援金額
  };
}

// 基本報酬単位数（令和6年度改定版）
export interface BasicRemunerationUnit {
  roomType: RoomType;
  careLevel: CareLevel;
  unit: number; // 1日あたりの単位数
}

// シミュレーション条件
export interface SimulationCondition {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;

  // 施設情報
  facilityName: string;
  totalCapacity: number;

  // 居室情報
  rooms: RoomCapacity[];

  // 稼働率（全体）
  occupancyRate: number; // パーセンテージ

  // 加算設定
  additions: Addition[];

  // 処遇改善
  treatmentImprovementAdditions: TreatmentImprovementAddition;

  // 個別連動加算（前月実績などを手動入力）
  individualLinkedAdditions: {
    adlMaintenanceAddition?: number; // ADL維持等加算（前月実績）
    oralCareManagementAddition?: number; // 口腔衛生管理加算（実施人数）
    nutritionManagementAddition?: number; // 栄養マネジメント加算（実施人数）
  };
}

// 計算結果
export interface CalculationResult {
  id: string;
  conditionId: string;
  conditionName: string;
  calculatedAt: Date;

  // 月間収益
  monthlyRevenue: {
    basicRemuneration: number; // 基本報酬
    additions: number; // 加算合計
    treatmentImprovement: number; // 処遇改善加算
    specificTreatmentImprovement: number; // 特定処遇改善加算
    baseUpSupport: number; // ベースアップ等支援加算
    treatmentImprovementSupport: number; // 処遇改善支援金（令和8年6月）
    total: number; // 合計
  };

  // 詳細内訳
  breakdown: {
    basicRemunerationByRoomType: Record<RoomType, number>;
    basicRemunerationByCareLevel: Record<CareLevel, number>;
    additionDetails: Array<{
      additionId: string;
      additionName: string;
      amount: number;
    }>;
  };
}

// シミュレーション履歴
export interface SimulationHistory {
  conditions: SimulationCondition[];
  results: CalculationResult[];
}

// 比較結果
export interface ComparisonResult {
  result1: CalculationResult;
  result2: CalculationResult;
  difference: {
    basicRemuneration: number;
    additions: number;
    treatmentImprovement: number;
    specificTreatmentImprovement: number;
    baseUpSupport: number;
    treatmentImprovementSupport: number;
    total: number;
    percentageChange: number;
  };
}
