import { useEffect, useState } from 'react';
import { fetchPredictionPatients, type PredictionPatient } from '../services/predictionApi';
import WaitingListFilters from './WaitingListFilters';
import WaitingListPatientRow from './WaitingListPatientRow';
import {
  enrichPatients,
  getNextSortConfig,
  getWaitingListViewModel,
  type SortConfig,
} from './waitingListViewModel';

const gridLayout = '80px 110px 140px 90px minmax(220px, 1fr) 340px 200px';

export default function WaitingList() {
  const [patients, setPatients] = useState<PredictionPatient[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [demoNotice, setDemoNotice] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'time', direction: 'asc' });

  useEffect(() => {
    let active = true;
    fetchPredictionPatients().then(({ patients: data, isDemoData, message }) => {
      if (!active) return;

      setPatients(enrichPatients(data));
      setDemoNotice(isDemoData ? message : '');
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const selectedArea = localStorage.getItem('fjcu-demo-duty-area');
  const { counts, displayedPatients } = getWaitingListViewModel(
    patients,
    selectedArea,
    selectedLevel,
    sortConfig,
  );

  const handleSort = (key: SortConfig['key']) => {
    setSortConfig((previous) => getNextSortConfig(previous, key));
  };

  return (
    <div style={{ backgroundColor: '#F9FAFB', minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
      <WaitingListFilters
        counts={counts}
        selectedLevel={selectedLevel}
        onSelectLevel={setSelectedLevel}
      />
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

            {displayedPatients.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: '#6B7280' }}>
                無符合此條件的病患資料
              </div>
            ) : (
              displayedPatients.map((patient, rowIndex) => (
                <WaitingListPatientRow
                  key={`${patient.visit_id ?? patient.prediction_id ?? rowIndex}`}
                  patient={patient}
                  gridLayout={gridLayout}
                />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
