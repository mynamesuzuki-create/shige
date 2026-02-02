import { BasicRemunerationUnit, RoomType, CareLevel, Addition } from '@/types';

// 特別養護老人ホーム基本報酬単位数（令和6年度改定版）
// 従来型個室の場合の単位数
export const BASIC_UNITS: BasicRemunerationUnit[] = [
  // 多床室
  { roomType: 'multi_bed', careLevel: 1, unit: 573 },
  { roomType: 'multi_bed', careLevel: 2, unit: 641 },
  { roomType: 'multi_bed', careLevel: 3, unit: 713 },
  { roomType: 'multi_bed', careLevel: 4, unit: 783 },
  { roomType: 'multi_bed', careLevel: 5, unit: 851 },

  // 従来型個室
  { roomType: 'private', careLevel: 1, unit: 573 },
  { roomType: 'private', careLevel: 2, unit: 641 },
  { roomType: 'private', careLevel: 3, unit: 713 },
  { roomType: 'private', careLevel: 4, unit: 783 },
  { roomType: 'private', careLevel: 5, unit: 851 },

  // ユニット型個室
  { roomType: 'unit', careLevel: 1, unit: 696 },
  { roomType: 'unit', careLevel: 2, unit: 764 },
  { roomType: 'unit', careLevel: 3, unit: 838 },
  { roomType: 'unit', careLevel: 4, unit: 908 },
  { roomType: 'unit', careLevel: 5, unit: 976 },
];

// 全国平均稼働率（特別養護老人ホーム）
export const AVERAGE_OCCUPANCY_RATE = 97.2;

// 加算マスターデータ
export const ADDITION_MASTER: Addition[] = [
  // サービス提供体制強化加算
  {
    id: 'service_structure_i',
    name: 'サービス提供体制強化加算I',
    enabled: false,
    category: 'service',
    calculationType: 'per_person',
    value: 22,
    linkedToOccupancy: false,
  },
  {
    id: 'service_structure_ii',
    name: 'サービス提供体制強化加算II',
    enabled: false,
    category: 'service',
    calculationType: 'per_person',
    value: 18,
    linkedToOccupancy: false,
  },
  {
    id: 'service_structure_iii',
    name: 'サービス提供体制強化加算III',
    enabled: false,
    category: 'service',
    calculationType: 'per_person',
    value: 6,
    linkedToOccupancy: false,
  },

  // 夜勤職員配置加算
  {
    id: 'night_shift_i',
    name: '夜勤職員配置加算I',
    enabled: false,
    category: 'staff_treatment',
    calculationType: 'per_person',
    value: 22,
    linkedToOccupancy: false,
  },
  {
    id: 'night_shift_ii',
    name: '夜勤職員配置加算II',
    enabled: false,
    category: 'staff_treatment',
    calculationType: 'per_person',
    value: 13,
    linkedToOccupancy: false,
  },

  // 看護体制加算
  {
    id: 'nursing_structure_i',
    name: '看護体制加算I',
    enabled: false,
    category: 'care_quality',
    calculationType: 'per_person',
    value: 4,
    linkedToOccupancy: false,
  },
  {
    id: 'nursing_structure_ii',
    name: '看護体制加算II',
    enabled: false,
    category: 'care_quality',
    calculationType: 'per_person',
    value: 8,
    linkedToOccupancy: false,
  },

  // 栄養マネジメント加算
  {
    id: 'nutrition_management',
    name: '栄養マネジメント強化加算',
    enabled: false,
    category: 'care_quality',
    calculationType: 'per_person',
    value: 11,
    linkedToOccupancy: true,
  },

  // 口腔衛生管理加算
  {
    id: 'oral_care_i',
    name: '口腔衛生管理加算I',
    enabled: false,
    category: 'care_quality',
    calculationType: 'per_person',
    value: 90,
    linkedToOccupancy: true,
  },
  {
    id: 'oral_care_ii',
    name: '口腔衛生管理加算II',
    enabled: false,
    category: 'care_quality',
    calculationType: 'per_person',
    value: 110,
    linkedToOccupancy: true,
  },

  // 個別機能訓練加算
  {
    id: 'individual_training_i',
    name: '個別機能訓練加算I',
    enabled: false,
    category: 'care_quality',
    calculationType: 'per_person',
    value: 12,
    linkedToOccupancy: true,
  },
  {
    id: 'individual_training_ii',
    name: '個別機能訓練加算II',
    enabled: false,
    category: 'care_quality',
    calculationType: 'per_person',
    value: 20,
    linkedToOccupancy: true,
  },

  // ADL維持等加算
  {
    id: 'adl_maintenance_i',
    name: 'ADL維持等加算I',
    enabled: false,
    category: 'care_quality',
    calculationType: 'per_person',
    value: 30,
    linkedToOccupancy: true,
  },
  {
    id: 'adl_maintenance_ii',
    name: 'ADL維持等加算II',
    enabled: false,
    category: 'care_quality',
    calculationType: 'per_person',
    value: 60,
    linkedToOccupancy: true,
  },

  // 認知症専門ケア加算
  {
    id: 'dementia_care_i',
    name: '認知症専門ケア加算I',
    enabled: false,
    category: 'care_quality',
    calculationType: 'per_person',
    value: 3,
    linkedToOccupancy: true,
  },
  {
    id: 'dementia_care_ii',
    name: '認知症専門ケア加算II',
    enabled: false,
    category: 'care_quality',
    calculationType: 'per_person',
    value: 4,
    linkedToOccupancy: true,
  },

  // 褥瘡マネジメント加算
  {
    id: 'pressure_ulcer_management',
    name: '褥瘡マネジメント加算',
    enabled: false,
    category: 'care_quality',
    calculationType: 'facility_wide',
    value: 3,
    linkedToOccupancy: true,
  },

  // 排せつ支援加算
  {
    id: 'excretion_support',
    name: '排せつ支援加算',
    enabled: false,
    category: 'care_quality',
    calculationType: 'per_person',
    value: 10,
    linkedToOccupancy: true,
  },

  // 自立支援促進加算
  {
    id: 'independence_support',
    name: '自立支援促進加算',
    enabled: false,
    category: 'care_quality',
    calculationType: 'per_person',
    value: 300,
    linkedToOccupancy: true,
  },

  // 科学的介護推進体制加算
  {
    id: 'scientific_care_i',
    name: '科学的介護推進体制加算I',
    enabled: false,
    category: 'care_quality',
    calculationType: 'per_person',
    value: 40,
    linkedToOccupancy: false,
  },
  {
    id: 'scientific_care_ii',
    name: '科学的介護推進体制加算II',
    enabled: false,
    category: 'care_quality',
    calculationType: 'per_person',
    value: 60,
    linkedToOccupancy: false,
  },

  // 安全対策体制加算
  {
    id: 'safety_measure',
    name: '安全対策体制加算',
    enabled: false,
    category: 'facility',
    calculationType: 'facility_wide',
    value: 20,
    linkedToOccupancy: false,
  },

  // 高齢者虐待防止措置未実施減算（マイナス加算）
  {
    id: 'abuse_prevention_deduction',
    name: '高齢者虐待防止措置未実施減算',
    enabled: false,
    category: 'facility',
    calculationType: 'percentage',
    value: -1, // -1%
    linkedToOccupancy: false,
  },
];

// 処遇改善加算の率（基本報酬+各種加算の合計に対する率）
export const TREATMENT_IMPROVEMENT_RATES = {
  // 介護職員処遇改善加算
  treatmentImprovement: {
    1: 0.117, // 加算I: 11.7%
    2: 0.085, // 加算II: 8.5%
    3: 0.047, // 加算III: 4.7%
    4: 0.029, // 加算IV: 2.9% (廃止予定)
    5: 0.010, // 加算V: 1.0% (廃止予定)
  },
  // 介護職員等特定処遇改善加算
  specificTreatmentImprovement: {
    1: 0.063, // 加算I: 6.3%
    2: 0.044, // 加算II: 4.4%
  },
  // 介護職員等ベースアップ等支援加算
  baseUpSupport: 0.029, // 2.9%
};

// 1単位あたりの金額（地域区分による、ここでは東京都特別区の例）
export const UNIT_PRICE = 11.40; // 円

// 処遇改善支援金（令和8年6月改定）の計算方法
// ※実際の計算方法は厚労省の詳細な規定に基づく
export const TREATMENT_IMPROVEMENT_SUPPORT_2026 = {
  enabled: true,
  baseRate: 0.015, // 仮の率（実際の値は厚労省の規定による）
};
