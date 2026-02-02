import {
  SimulationCondition,
  CalculationResult,
  CareLevel,
  RoomType,
} from '@/types';
import {
  BASIC_UNITS,
  TREATMENT_IMPROVEMENT_RATES,
  UNIT_PRICE,
  TREATMENT_IMPROVEMENT_SUPPORT_2026,
} from './masterData';

// 基本報酬の単位数を取得
function getBasicUnit(roomType: RoomType, careLevel: CareLevel): number {
  const unit = BASIC_UNITS.find(
    (u) => u.roomType === roomType && u.careLevel === careLevel
  );
  return unit?.unit || 0;
}

// 月間基本報酬を計算（1ヶ月 = 30日として計算）
function calculateMonthlyBasicRemuneration(
  condition: SimulationCondition
): {
  total: number;
  byRoomType: Record<RoomType, number>;
  byCareLevel: Record<CareLevel, number>;
} {
  const byRoomType: Record<RoomType, number> = {
    multi_bed: 0,
    private: 0,
    unit: 0,
  };
  const byCareLevel: Record<CareLevel, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  let total = 0;

  condition.rooms.forEach((room) => {
    // 各要介護度別の人数で計算
    Object.entries(room.careLevelDistribution).forEach(([level, count]) => {
      const careLevel = parseInt(level) as CareLevel;
      const basicUnit = getBasicUnit(room.roomType, careLevel);
      const monthlyUnits = basicUnit * count * 30; // 30日分
      const monthlyAmount = monthlyUnits * UNIT_PRICE;

      total += monthlyAmount;
      byRoomType[room.roomType] += monthlyAmount;
      byCareLevel[careLevel] += monthlyAmount;
    });
  });

  return { total, byRoomType, byCareLevel };
}

// 加算を計算
function calculateAdditions(
  condition: SimulationCondition,
  basicRemuneration: number
): {
  total: number;
  details: Array<{ additionId: string; additionName: string; amount: number }>;
} {
  const details: Array<{
    additionId: string;
    additionName: string;
    amount: number;
  }> = [];
  let total = 0;

  // 総利用者数を計算
  const totalUsers = condition.rooms.reduce((sum, room) => {
    return (
      sum +
      Object.values(room.careLevelDistribution).reduce((s, c) => s + c, 0)
    );
  }, 0);

  condition.additions.forEach((addition) => {
    if (!addition.enabled) return;

    let amount = 0;

    if (addition.calculationType === 'per_person' && addition.value) {
      // 1人1日あたりの単位数 × 人数 × 30日
      amount = addition.value * totalUsers * 30 * UNIT_PRICE;
    } else if (
      addition.calculationType === 'facility_wide' &&
      addition.value
    ) {
      // 事業所全体での加算
      amount = addition.value * totalUsers * 30 * UNIT_PRICE;
    } else if (addition.calculationType === 'percentage' && addition.value) {
      // パーセンテージ加算（減算の場合は負の値）
      amount = basicRemuneration * addition.value;
    }

    details.push({
      additionId: addition.id,
      additionName: addition.name,
      amount,
    });

    total += amount;
  });

  return { total, details };
}

// 処遇改善加算を計算
function calculateTreatmentImprovementAdditions(
  condition: SimulationCondition,
  baseAmount: number // 基本報酬 + 各種加算の合計
): {
  treatmentImprovement: number;
  specificTreatmentImprovement: number;
  baseUpSupport: number;
  treatmentImprovementSupport: number;
} {
  let treatmentImprovement = 0;
  let specificTreatmentImprovement = 0;
  let baseUpSupport = 0;
  let treatmentImprovementSupport = 0;

  const { treatmentImprovementAdditions } = condition;

  // 介護職員処遇改善加算
  if (treatmentImprovementAdditions.treatmentImprovement.enabled) {
    const grade = treatmentImprovementAdditions.treatmentImprovement.grade;
    const rate = TREATMENT_IMPROVEMENT_RATES.treatmentImprovement[grade];
    treatmentImprovement = baseAmount * rate;
  }

  // 介護職員等特定処遇改善加算
  if (treatmentImprovementAdditions.specificTreatmentImprovement.enabled) {
    const grade =
      treatmentImprovementAdditions.specificTreatmentImprovement.grade;
    const rate = TREATMENT_IMPROVEMENT_RATES.specificTreatmentImprovement[grade];
    specificTreatmentImprovement = baseAmount * rate;
  }

  // 介護職員等ベースアップ等支援加算
  if (treatmentImprovementAdditions.baseUpSupport.enabled) {
    const rate = TREATMENT_IMPROVEMENT_RATES.baseUpSupport;
    baseUpSupport = baseAmount * rate;
  }

  // 処遇改善支援金（令和8年6月改定）
  if (treatmentImprovementAdditions.treatmentImprovementSupport.enabled) {
    if (treatmentImprovementAdditions.treatmentImprovementSupport.amount) {
      // 手動入力の金額を使用
      treatmentImprovementSupport =
        treatmentImprovementAdditions.treatmentImprovementSupport.amount;
    } else {
      // 自動計算（仮の計算方法）
      treatmentImprovementSupport =
        baseAmount * TREATMENT_IMPROVEMENT_SUPPORT_2026.baseRate;
    }
  }

  return {
    treatmentImprovement,
    specificTreatmentImprovement,
    baseUpSupport,
    treatmentImprovementSupport,
  };
}

// メインの計算関数
export function calculateRevenue(
  condition: SimulationCondition
): CalculationResult {
  // 基本報酬を計算
  const basicRemunerationData =
    calculateMonthlyBasicRemuneration(condition);
  const basicRemuneration = basicRemunerationData.total;

  // 加算を計算
  const additionsData = calculateAdditions(condition, basicRemuneration);
  const additions = additionsData.total;

  // 基本報酬 + 加算の合計
  const baseAmount = basicRemuneration + additions;

  // 処遇改善加算を計算
  const treatmentImprovementData =
    calculateTreatmentImprovementAdditions(condition, baseAmount);

  // 総合計
  const total =
    baseAmount +
    treatmentImprovementData.treatmentImprovement +
    treatmentImprovementData.specificTreatmentImprovement +
    treatmentImprovementData.baseUpSupport +
    treatmentImprovementData.treatmentImprovementSupport;

  const result: CalculationResult = {
    id: `result_${Date.now()}`,
    conditionId: condition.id,
    conditionName: condition.name,
    calculatedAt: new Date(),
    monthlyRevenue: {
      basicRemuneration: Math.round(basicRemuneration),
      additions: Math.round(additions),
      treatmentImprovement: Math.round(
        treatmentImprovementData.treatmentImprovement
      ),
      specificTreatmentImprovement: Math.round(
        treatmentImprovementData.specificTreatmentImprovement
      ),
      baseUpSupport: Math.round(treatmentImprovementData.baseUpSupport),
      treatmentImprovementSupport: Math.round(
        treatmentImprovementData.treatmentImprovementSupport
      ),
      total: Math.round(total),
    },
    breakdown: {
      basicRemunerationByRoomType: {
        multi_bed: Math.round(basicRemunerationData.byRoomType.multi_bed),
        private: Math.round(basicRemunerationData.byRoomType.private),
        unit: Math.round(basicRemunerationData.byRoomType.unit),
      },
      basicRemunerationByCareLevel: {
        1: Math.round(basicRemunerationData.byCareLevel[1]),
        2: Math.round(basicRemunerationData.byCareLevel[2]),
        3: Math.round(basicRemunerationData.byCareLevel[3]),
        4: Math.round(basicRemunerationData.byCareLevel[4]),
        5: Math.round(basicRemunerationData.byCareLevel[5]),
      },
      additionDetails: additionsData.details.map((d) => ({
        ...d,
        amount: Math.round(d.amount),
      })),
    },
  };

  return result;
}

// 比較計算
export function compareResults(
  result1: CalculationResult,
  result2: CalculationResult
) {
  const difference = {
    basicRemuneration:
      result2.monthlyRevenue.basicRemuneration -
      result1.monthlyRevenue.basicRemuneration,
    additions:
      result2.monthlyRevenue.additions - result1.monthlyRevenue.additions,
    treatmentImprovement:
      result2.monthlyRevenue.treatmentImprovement -
      result1.monthlyRevenue.treatmentImprovement,
    specificTreatmentImprovement:
      result2.monthlyRevenue.specificTreatmentImprovement -
      result1.monthlyRevenue.specificTreatmentImprovement,
    baseUpSupport:
      result2.monthlyRevenue.baseUpSupport -
      result1.monthlyRevenue.baseUpSupport,
    treatmentImprovementSupport:
      result2.monthlyRevenue.treatmentImprovementSupport -
      result1.monthlyRevenue.treatmentImprovementSupport,
    total: result2.monthlyRevenue.total - result1.monthlyRevenue.total,
    percentageChange:
      ((result2.monthlyRevenue.total - result1.monthlyRevenue.total) /
        result1.monthlyRevenue.total) *
      100,
  };

  return {
    result1,
    result2,
    difference,
  };
}
