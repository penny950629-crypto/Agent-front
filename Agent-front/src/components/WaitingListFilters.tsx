import { TRIAGE_LEVELS, type TriageCounts } from './waitingListViewModel';

const triageColors: Record<number, string> = {
  1: '#EF4444',
  2: '#EA580C',
  3: '#EAB308',
  4: '#22C55E',
  5: '#3B82F6',
};

const triageLabels = ['一', '二', '三', '四', '五'];

interface WaitingListFiltersProps {
  counts: TriageCounts;
  selectedLevel: number | null;
  onSelectLevel: (level: number | null) => void;
}

export default function WaitingListFilters({
  counts,
  selectedLevel,
  onSelectLevel,
}: WaitingListFiltersProps) {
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
    } as const;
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
        <button type="button" onClick={() => onSelectLevel(null)} style={filterBtnStyle(null)}>
          全部 {counts.total} 人
        </button>
        {TRIAGE_LEVELS.map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => onSelectLevel(level === selectedLevel ? null : level)}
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
            {triageLabels[level - 1]}級 {counts[level]} 人
          </button>
        ))}
      </div>
    </div>
  );
}
