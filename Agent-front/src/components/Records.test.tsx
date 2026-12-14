import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Records from './Records';

const visibleRecordNames = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .flatMap((row) => {
      const nameCell = within(row).queryByText(/示範病患 [AB]/);
      return nameCell ? [nameCell.textContent] : [];
    });

describe('病歷日期區間篩選', () => {
  it('[AC-Records-1] 起訖日期均包含邊界當日', () => {
    render(<Records />);
    fireEvent.change(screen.getByLabelText('起始日期'), { target: { value: '2026-07-28' } });
    fireEvent.change(screen.getByLabelText('結束日期'), { target: { value: '2026-07-28' } });

    expect(visibleRecordNames()).toHaveLength(2);
  });

  it('[AC-Records-1] 僅設定起日或迄日仍可篩選相符紀錄', () => {
    const { unmount } = render(<Records />);
    fireEvent.change(screen.getByLabelText('起始日期'), { target: { value: '2026-07-28' } });
    expect(visibleRecordNames()).toHaveLength(2);

    unmount();
    render(<Records />);
    fireEvent.change(screen.getByLabelText('結束日期'), { target: { value: '2026-07-28' } });
    expect(visibleRecordNames()).toHaveLength(2);
  });

  it('[AC-Records-1] 起日晚於迄日時不顯示不符合區間的病歷', () => {
    render(<Records />);
    fireEvent.change(screen.getByLabelText('起始日期'), { target: { value: '2026-07-29' } });
    fireEvent.change(screen.getByLabelText('結束日期'), { target: { value: '2026-07-27' } });

    expect(screen.getByText('此日期區間沒有符合的急診病歷紀錄')).toBeInTheDocument();
    expect(visibleRecordNames()).toHaveLength(0);
  });
});
