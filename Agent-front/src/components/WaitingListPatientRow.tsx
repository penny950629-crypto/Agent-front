import { VitalBar } from './VitalBar';
import { getPredictedDisposition, type PredictionPatient } from '../services/predictionApi';

const triageColors: Record<number, string> = {
  1: '#EF4444',
  2: '#EA580C',
  3: '#EAB308',
  4: '#22C55E',
  5: '#3B82F6',
};

interface WaitingListPatientRowProps {
  patient: PredictionPatient;
  gridLayout: string;
}

export default function WaitingListPatientRow({ patient, gridLayout }: WaitingListPatientRowProps) {
  const admitPrediction = getPredictedDisposition(patient.admit_distribution);
  const hasRisk =
    patient.serious_risk_pct !== null &&
    patient.serious_risk_pct !== undefined &&
    Number.isFinite(patient.serious_risk_pct);
  const riskColor = !hasRisk ? '#6B7280' : patient.serious_risk_pct! > 50 ? '#EF4444' : '#10B981';

  const tVal = patient.vitals?.t;
  const hrVal = patient.vitals?.hr;
  const rrVal = patient.vitals?.rr;
  const sbpVal = patient.vitals?.sbp;
  const dbpVal = patient.vitals?.dbp;
  const spo2Val = patient.vitals?.spo2;

  return (
    <div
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

      <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
        <VitalBar
          label="T"
          displayValue={tVal !== undefined ? tVal.toFixed(1) : '--'}
          numericValue={tVal}
          age={patient.age}
        />
        <VitalBar label="HR" displayValue={hrVal !== undefined ? hrVal : '--'} numericValue={hrVal} age={patient.age} />
        <VitalBar label="RR" displayValue={rrVal !== undefined ? rrVal : '--'} numericValue={rrVal} age={patient.age} />
        <VitalBar label="SBP" displayValue={sbpVal !== undefined ? sbpVal : '--'} numericValue={sbpVal} age={patient.age} />
        <VitalBar label="DBP" displayValue={dbpVal !== undefined ? dbpVal : '--'} numericValue={dbpVal} age={patient.age} />
        <VitalBar
          label="SPO2"
          displayValue={spo2Val !== undefined ? spo2Val : '--'}
          numericValue={spo2Val}
          age={patient.age}
        />
      </div>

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
}
