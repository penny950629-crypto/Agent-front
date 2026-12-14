import { useEffect, useState, useMemo } from 'react';
import { VitalBar } from '../components/VitalBar';
import {
  fetchPredictionPatients,
  getPredictedDisposition,
  type PredictionPatient,
} from '../services/predictionApi';

const triageColors: Record<number, string> = {
  1: '#EF4444', // 紅
  2: '#EA580C', // 橘
  3: '#EAB308', // 黃
  4: '#22C55E', // 綠
  5: '#3B82F6', // 藍
};

function toValidNumber(value: unknown): number | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const num = Number(value);
  return Number.isFinite(num) ? num : undefined;
}

export default function WaitingList() {
  const [patients, setPatients] = useState<PredictionPatient[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [demoNotice, setDemoNotice] = useState('');

  // 篩選狀態：null 代表顯示全部
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);

  // 預設依到診時間排序
  const [sortConfig, setSortConfig] = useState<{ key: 'time' | 'risk'; direction: 'asc' | 'desc' }>({
    key: 'time',
    direction: 'asc',
  });

  useEffect(() => {
    let active = true;
    fetchPredictionPatients().then(({ patients: data, isDemoData, message }) => {
      if (!active) return;

      const enrichedData = data.map((item, index) => {
        const t = toValidNumber(item.vitals?.t ?? item.t);
        const hr = toValidNumber(item.vitals?.hr ?? item.hr);
        const rr = toValidNumber(item.vitals?.rr ?? item.rr);
        const sbp = toValidNumber(item.vitals?.sbp ?? item.sbp);
        const dbp = toValidNumber(item.vitals?.dbp ?? item.dbp);
        const spo2 = toValidNumber(item.vitals?.spo2 ?? item.spo2);

        const rawRisk = item.serious_risk_pct;
        const parsedRisk =
          rawRisk !== null && rawRisk !== undefined && Number.isFinite(Number(rawRisk))
            ? Number(rawRisk)
            : null;

        return {
          ...item,
          arrivalTime: item.arrivalTime || '--:--',
          medicalRecordNo: item.medicalRecordNo || String(item.patient_id ?? index + 1).padStart(8, '0'),
          gender: item.gender || '--',
          age: item.age ?? 0,
          complaint: item.complaint || '無主訴紀錄',
          vitals: { t, hr, rr, sbp, dbp, spo2 },
          serious_risk_pct: parsedRisk,
        };
      });

      setPatients(enrichedData);
      setDemoNotice(isDemoData ? message : '');
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  // 計算各級檢傷人數
  const activePatients = patients.filter((patient) => {
    const selectedArea = localStorage.getItem('fjcu-demo-duty-area');
    const inSelectedArea = !selectedArea || !patient.area || patient.area === selectedArea;
    return inSelectedArea;
  });

  const counts = { total: activePatients.length, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  activePatients.forEach((p) => {
    if (p.triage_degree >= 1 && p.triage_degree <= 5) {
      counts[p.triage_degree as keyof typeof counts]++;
    }
  });

  const handleSort = (key: 'time' | 'risk') => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key, direction: key === 'risk' ? 'desc' : 'asc' };
    });
  };

  const displayedPatients = useMemo(() => {
    const result = [...activePatients];

    if (selectedLevel !== null) {
      return result
        .filter((p) => p.triage_degree === selectedLevel)
        .sort((a, b) => comparePatients(a, b, sortConfig));
    }

    result.sort((a, b) => comparePatients(a, b, sortConfig));
    return result;
  }, [activePatients, selectedLevel, sortConfig]);

  const gridLayout = '80px 110px 140px 90px minmax(220px, 1fr) 340px 200px';

  const renderTopBar = () => {
    const filterBtnStyle = (level: number | null, color?: string) => {
      const isSelected = selectedLevel === level;
      return {
        backgroundColor: isSelected && level === null ? '#3B82F6' : '#fff',
        color: isSelected && level === null ? '#fff' : '#1F2937',
        border: isSelected && level !== null ? `2px solid ${color}` : '1px solid #E5E7EB',
        padding: '6px 14px',
        borderRadius: '999px',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        cursor: 'pointer',
        transition: 'all 0.2s',
        outline: 'none',
        fontWeight: isSelected ? 'bold' : 'normal',
      };
    };

    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          padding: '16px 24px',
          backgroundColor: '#fff',
          borderBottom: '1px solid #E5E7EB',
        }}
      >
        <h2
          style={{
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '20px',
            color: '#1F2937',
            fontWeight: 'bold',
          }}
        >
          <span style={{ color: '#3B82F6' }}>👥</span> 當前候診名單
        </h2>
        <div style={{ display: 'flex', gap: '12px', fontSize: '14px' }}>
          <button type="button" onClick={() => setSelectedLevel(null)} style={filterBtnStyle(null)}>
            全部 {counts.total} 人
          </button>
          {[1, 2, 3, 4, 5].map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setSelectedLevel(level === selectedLevel ? null : level)}
              style={filterBtnStyle(level, triageColors[level])}
            >
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: triageColors[level],
                }}
              />
              {['一', '二', '三', '四', '五'][level - 1]}級 {counts[level as keyof typeof counts]} 人
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div style={{ backgroundColor: '#F9FAFB', minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
      {renderTopBar()}
      {demoNotice && (
        <div
          role="status"
          style={{
            padding: '8px 24px',
            color: '#92400E',
            backgroundColor: '#FEF3C7',
            fontSize: '13px',
          }}
        >
          {demoNotice}
        </div>
      )}

      <div style={{ padding: '0 24px', flex: 1, overflow: 'auto' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center' }}>資料載入中...</div>
        ) : (
          <div
            style={{
              backgroundColor: '#fff',
              marginTop: '16px',
              borderRadius: '8px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              minWidth: '1100px',
            }}
          >
            {/* 表格標題列 */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: gridLayout,
                gap: '16px',
                padding: '16px 24px',
                borderBottom: '2px solid #E5E7EB',
                color: '#6B7280',
                fontSize: '14px',
                fontWeight: 'bold',
                alignItems: 'center',
                position: 'sticky',
                top: 0,
                zIndex: 10,
                backgroundColor: '#fff',
              }}
            >
              <div
                style={{ cursor: 'pointer', userSelect: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}
                onClick={() => handleSort('time')}
                title="點擊依到診時間排序"
              >
                <span>到診</span>
                <span>🕒</span>
                <span
                  style={{
                    color: sortConfig.key === 'time' ? '#2563EB' : '#94A3B8',
                    fontWeight: 'bold',
                    fontSize: '15px',
                  }}
                >
                  {sortConfig.key === 'time' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : '↑'}
                </span>
              </div>

              <div>病歷號</div>
              <div>姓名</div>
              <div>檢傷</div>
              <div>護理主訴</div>

              <div style={{ textAlign: 'center' }}>
                生命徵象即時分析
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(6, 36px)',
                    justifyContent: 'center',
                    gap: '16px',
                    fontSize: '11px',
                    color: '#9CA3AF',
                    fontWeight: 'normal',
                    marginTop: '2px',
                  }}
                >
                  {['T', 'HR', 'RR', 'SBP', 'DBP', 'SPO2'].map((label) => (
                    <span key={label}>{label}</span>
                  ))}
                </div>
              </div>

              <div
                style={{
                  cursor: 'pointer',
                  userSelect: 'none',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '4px',
                }}
                onClick={() => handleSort('risk')}
                title="點擊依 3 小時內模型惡化風險排序"
              >
                <span>AI 預測</span>
                <span
                  style={{
                    color: sortConfig.key === 'risk' ? '#2563EB' : '#94A3B8',
                    fontWeight: 'bold',
                    fontSize: '15px',
                  }}
                >
                  {sortConfig.key === 'risk' ? (sortConfig.direction === 'desc' ? '↓' : '↑') : '↓'}
                </span>
              </div>
            </div>

            {/* 病患列表 */}
            {displayedPatients.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: '#6B7280' }}>
                無符合此條件的病患資料
              </div>
            ) : (
              displayedPatients.map((patient, rowIndex) => {
                const admitPrediction = getPredictedDisposition(patient.admit_distribution);
                const hasRisk =
                  patient.serious_risk_pct !== null &&
                  patient.serious_risk_pct !== undefined &&
                  Number.isFinite(patient.serious_risk_pct);
                const riskColor = !hasRisk
                  ? '#6B7280'
                  : patient.serious_risk_pct! > 50
                  ? '#EF4444'
                  : '#10B981';

                const tVal = patient.vitals?.t;
                const hrVal = patient.vitals?.hr;
                const rrVal = patient.vitals?.rr;
                const sbpVal = patient.vitals?.sbp;
                const dbpVal = patient.vitals?.dbp;
                const spo2Val = patient.vitals?.spo2;

                return (
                  <div
                    key={`${patient.visit_id ?? patient.prediction_id ?? rowIndex}`}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: gridLayout,
                      gap: '16px',
                      padding: '20px 24px',
                      borderBottom: '1px solid #F3F4F6',
                      alignItems: 'center',
                    }}
                  >
                    <div style={{ color: '#4B5563', fontWeight: '500' }}>{patient.arrivalTime}</div>
                    <div style={{ color: '#3B82F6', fontFamily: 'monospace' }}>{patient.medicalRecordNo}</div>
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '16px', color: '#111827' }}>
                        {patient.patient_name}
                      </div>
                      <div style={{ fontSize: '13px', color: '#6B7280', marginTop: '2px' }}>
                        {patient.gender}, {patient.age}Y
                      </div>
                    </div>
                    <div>
                      <span
                        style={{
                          backgroundColor: triageColors[patient.triage_degree] || '#9CA3AF',
                          color: '#fff',
                          padding: '4px 12px',
                          borderRadius: '999px',
                          fontSize: '13px',
                          fontWeight: 'bold',
                        }}
                      >
                        級數 {patient.triage_degree}
                      </span>
                    </div>
                    <div style={{ color: '#4B5563', fontSize: '14px', paddingRight: '12px', lineHeight: '1.5' }}>
                      {patient.complaint}
                    </div>

                    {/* 生命徵象區塊：缺漏或無效顯示 -- */}
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
                      <VitalBar
                        label="T"
                        displayValue={tVal !== undefined ? tVal.toFixed(1) : '--'}
                        numericValue={tVal}
                        age={patient.age}
                      />
                      <VitalBar
                        label="HR"
                        displayValue={hrVal !== undefined ? hrVal : '--'}
                        numericValue={hrVal}
                        age={patient.age}
                      />
                      <VitalBar
                        label="RR"
                        displayValue={rrVal !== undefined ? rrVal : '--'}
                        numericValue={rrVal}
                        age={patient.age}
                      />
                      <VitalBar
                        label="SBP"
                        displayValue={sbpVal !== undefined ? sbpVal : '--'}
                        numericValue={sbpVal}
                        age={patient.age}
                      />
                      <VitalBar
                        label="DBP"
                        displayValue={dbpVal !== undefined ? dbpVal : '--'}
                        numericValue={dbpVal}
                        age={patient.age}
                      />
                      <VitalBar
                        label="SPO2"
                        displayValue={spo2Val !== undefined ? spo2Val : '--'}
                        numericValue={spo2Val}
                        age={patient.age}
                      />
                    </div>

                    {/* AI 預測區塊：標示模型預測，缺漏不以 0% 冒充 */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <div
                          style={{
                            flex: 1,
                            border: `1px solid ${riskColor}33`,
                            backgroundColor: `${riskColor}11`,
                            borderRadius: '4px',
                            padding: '4px',
                            textAlign: 'center',
                          }}
                        >
                          <div style={{ fontSize: '10px', color: riskColor }}>3hr 模型惡化預測</div>
                          <div style={{ fontSize: hasRisk ? '15px' : '12px', fontWeight: 'bold', color: riskColor }}>
                            {hasRisk ? `${patient.serious_risk_pct}%` : '無預測資料'}
                          </div>
                        </div>
                        <div
                          style={{
                            flex: 1,
                            border: '1px solid #E5E7EB',
                            borderRadius: '4px',
                            padding: '4px',
                            textAlign: 'center',
                          }}
                        >
                          <div style={{ fontSize: '10px', color: '#6B7280' }}>模型轉歸預測</div>
                          <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#374151', marginTop: '2px' }}>
                            {admitPrediction}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function comparePatients(
  a: PredictionPatient,
  b: PredictionPatient,
  sortConfig: { key: 'time' | 'risk'; direction: 'asc' | 'desc' }
): number {
  if (sortConfig.key === 'time') {
    const timeA = a.arrivalTime || '';
    const timeB = b.arrivalTime || '';
    return sortConfig.direction === 'asc' ? timeA.localeCompare(timeB) : timeB.localeCompare(timeA);
  }

  if (sortConfig.key === 'risk') {
    const hasA = a.serious_risk_pct !== null && a.serious_risk_pct !== undefined && Number.isFinite(a.serious_risk_pct);
    const hasB = b.serious_risk_pct !== null && b.serious_risk_pct !== undefined && Number.isFinite(b.serious_risk_pct);
    if (!hasA && !hasB) return 0;
    if (!hasA) return 1;
    if (!hasB) return -1;
    return sortConfig.direction === 'asc'
      ? a.serious_risk_pct! - b.serious_risk_pct!
      : b.serious_risk_pct! - a.serious_risk_pct!;
  }

  return 0;
}