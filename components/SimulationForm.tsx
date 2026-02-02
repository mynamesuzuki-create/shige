'use client';

import { useState } from 'react';
import { SimulationCondition, RoomCapacity, CareLevel } from '@/types';
import { ADDITION_MASTER, AVERAGE_OCCUPANCY_RATE } from '@/lib/masterData';

interface SimulationFormProps {
  onSubmit: (condition: SimulationCondition) => void;
  initialCondition?: SimulationCondition;
}

export default function SimulationForm({
  onSubmit,
  initialCondition,
}: SimulationFormProps) {
  const [facilityName, setFacilityName] = useState(
    initialCondition?.facilityName || '特別養護老人ホーム'
  );
  const [occupancyRate, setOccupancyRate] = useState(
    initialCondition?.occupancyRate || AVERAGE_OCCUPANCY_RATE
  );
  const [rooms, setRooms] = useState<RoomCapacity[]>(
    initialCondition?.rooms || [
      {
        roomType: 'multi_bed',
        capacity: 50,
        currentUsers: 49,
        careLevelDistribution: { 1: 5, 2: 8, 3: 12, 4: 15, 5: 9 },
      },
    ]
  );

  const [enabledAdditions, setEnabledAdditions] = useState<Set<string>>(
    new Set(
      initialCondition?.additions
        .filter((a) => a.enabled)
        .map((a) => a.id) || []
    )
  );

  const [treatmentImprovementGrade, setTreatmentImprovementGrade] = useState<
    1 | 2 | 3 | 4 | 5
  >(initialCondition?.treatmentImprovementAdditions.treatmentImprovement.grade || 1);

  const [specificTreatmentImprovementGrade, setSpecificTreatmentImprovementGrade] =
    useState<1 | 2>(
      initialCondition?.treatmentImprovementAdditions.specificTreatmentImprovement
        .grade || 1
    );

  const [treatmentImprovementEnabled, setTreatmentImprovementEnabled] =
    useState(
      initialCondition?.treatmentImprovementAdditions.treatmentImprovement
        .enabled || false
    );

  const [
    specificTreatmentImprovementEnabled,
    setSpecificTreatmentImprovementEnabled,
  ] = useState(
    initialCondition?.treatmentImprovementAdditions.specificTreatmentImprovement
      .enabled || false
  );

  const [baseUpSupportEnabled, setBaseUpSupportEnabled] = useState(
    initialCondition?.treatmentImprovementAdditions.baseUpSupport.enabled ||
      false
  );

  const [treatmentImprovementSupportEnabled, setTreatmentImprovementSupportEnabled] =
    useState(
      initialCondition?.treatmentImprovementAdditions.treatmentImprovementSupport
        .enabled || false
    );

  const handleAddRoom = () => {
    setRooms([
      ...rooms,
      {
        roomType: 'multi_bed',
        capacity: 10,
        currentUsers: 10,
        careLevelDistribution: { 1: 2, 2: 2, 3: 2, 4: 2, 5: 2 },
      },
    ]);
  };

  const handleRemoveRoom = (index: number) => {
    setRooms(rooms.filter((_, i) => i !== index));
  };

  const handleRoomChange = (
    index: number,
    field: keyof RoomCapacity,
    value: any
  ) => {
    const newRooms = [...rooms];
    newRooms[index] = { ...newRooms[index], [field]: value };
    setRooms(newRooms);
  };

  const handleCareLevelChange = (
    roomIndex: number,
    careLevel: CareLevel,
    count: number
  ) => {
    const newRooms = [...rooms];
    newRooms[roomIndex].careLevelDistribution[careLevel] = count;
    setRooms(newRooms);
  };

  const toggleAddition = (additionId: string) => {
    const newSet = new Set(enabledAdditions);
    if (newSet.has(additionId)) {
      newSet.delete(additionId);
    } else {
      newSet.add(additionId);
    }
    setEnabledAdditions(newSet);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const condition: SimulationCondition = {
      id: initialCondition?.id || `condition_${Date.now()}`,
      name: initialCondition?.name || `シミュレーション_${new Date().toLocaleDateString()}`,
      createdAt: initialCondition?.createdAt || new Date(),
      updatedAt: new Date(),
      facilityName,
      totalCapacity: rooms.reduce((sum, room) => sum + room.capacity, 0),
      rooms,
      occupancyRate,
      additions: ADDITION_MASTER.map((addition) => ({
        ...addition,
        enabled: enabledAdditions.has(addition.id),
      })),
      treatmentImprovementAdditions: {
        treatmentImprovement: {
          enabled: treatmentImprovementEnabled,
          grade: treatmentImprovementGrade,
        },
        specificTreatmentImprovement: {
          enabled: specificTreatmentImprovementEnabled,
          grade: specificTreatmentImprovementGrade,
        },
        baseUpSupport: {
          enabled: baseUpSupportEnabled,
        },
        treatmentImprovementSupport: {
          enabled: treatmentImprovementSupportEnabled,
        },
      },
      individualLinkedAdditions: {},
    };

    onSubmit(condition);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 施設情報 */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4">施設情報</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">施設名</label>
            <input
              type="text"
              value={facilityName}
              onChange={(e) => setFacilityName(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              稼働率 ({occupancyRate.toFixed(1)}%)
            </label>
            <input
              type="range"
              min="0"
              max="100"
              step="0.1"
              value={occupancyRate}
              onChange={(e) => setOccupancyRate(parseFloat(e.target.value))}
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* 居室情報 */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">居室情報</h2>
          <button
            type="button"
            onClick={handleAddRoom}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            居室を追加
          </button>
        </div>

        {rooms.map((room, index) => (
          <div key={index} className="mb-6 p-4 border rounded-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">居室 {index + 1}</h3>
              {rooms.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveRoom(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  削除
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  居室区分
                </label>
                <select
                  value={room.roomType}
                  onChange={(e) =>
                    handleRoomChange(index, 'roomType', e.target.value)
                  }
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="multi_bed">多床室</option>
                  <option value="private">個室</option>
                  <option value="unit">ユニット型個室</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">定員</label>
                <input
                  type="number"
                  value={room.capacity}
                  onChange={(e) =>
                    handleRoomChange(
                      index,
                      'capacity',
                      parseInt(e.target.value)
                    )
                  }
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                要介護度別人数
              </label>
              <div className="grid grid-cols-5 gap-2">
                {([1, 2, 3, 4, 5] as CareLevel[]).map((level) => (
                  <div key={level}>
                    <label className="block text-xs mb-1">
                      要介護{level}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={room.careLevelDistribution[level]}
                      onChange={(e) =>
                        handleCareLevelChange(
                          index,
                          level,
                          parseInt(e.target.value) || 0
                        )
                      }
                      className="w-full px-2 py-1 border rounded text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 加算設定 */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4">加算設定</h2>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {ADDITION_MASTER.map((addition) => (
            <label
              key={addition.id}
              className="flex items-center p-2 hover:bg-gray-50 rounded"
            >
              <input
                type="checkbox"
                checked={enabledAdditions.has(addition.id)}
                onChange={() => toggleAddition(addition.id)}
                className="mr-3"
              />
              <span className="text-sm">{addition.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 処遇改善加算 */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4">処遇改善加算</h2>
        <div className="space-y-4">
          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={treatmentImprovementEnabled}
                onChange={(e) =>
                  setTreatmentImprovementEnabled(e.target.checked)
                }
                className="mr-2"
              />
              <span className="font-medium">介護職員処遇改善加算</span>
            </label>
            {treatmentImprovementEnabled && (
              <select
                value={treatmentImprovementGrade}
                onChange={(e) =>
                  setTreatmentImprovementGrade(
                    parseInt(e.target.value) as 1 | 2 | 3 | 4 | 5
                  )
                }
                className="mt-2 ml-6 px-3 py-2 border rounded-md"
              >
                <option value={1}>加算I (11.7%)</option>
                <option value={2}>加算II (8.5%)</option>
                <option value={3}>加算III (4.7%)</option>
                <option value={4}>加算IV (2.9%)</option>
                <option value={5}>加算V (1.0%)</option>
              </select>
            )}
          </div>

          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={specificTreatmentImprovementEnabled}
                onChange={(e) =>
                  setSpecificTreatmentImprovementEnabled(e.target.checked)
                }
                className="mr-2"
              />
              <span className="font-medium">
                介護職員等特定処遇改善加算
              </span>
            </label>
            {specificTreatmentImprovementEnabled && (
              <select
                value={specificTreatmentImprovementGrade}
                onChange={(e) =>
                  setSpecificTreatmentImprovementGrade(
                    parseInt(e.target.value) as 1 | 2
                  )
                }
                className="mt-2 ml-6 px-3 py-2 border rounded-md"
              >
                <option value={1}>加算I (6.3%)</option>
                <option value={2}>加算II (4.4%)</option>
              </select>
            )}
          </div>

          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={baseUpSupportEnabled}
                onChange={(e) => setBaseUpSupportEnabled(e.target.checked)}
                className="mr-2"
              />
              <span className="font-medium">
                介護職員等ベースアップ等支援加算 (2.9%)
              </span>
            </label>
          </div>

          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={treatmentImprovementSupportEnabled}
                onChange={(e) =>
                  setTreatmentImprovementSupportEnabled(e.target.checked)
                }
                className="mr-2"
              />
              <span className="font-medium">
                処遇改善支援金（令和8年6月改定）
              </span>
            </label>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="px-8 py-3 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600"
        >
          計算実行
        </button>
      </div>
    </form>
  );
}
