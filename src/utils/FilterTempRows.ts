import type { ChartFilter } from '@/model/ChartFilter';
import type { TempDTO } from '@/requests/TempDTO';

export function filterTempRows(
  tempRows: TempDTO[],
  filter: ChartFilter
): TempDTO[] {
  if (
    Number.isNaN(filter.startDate.getTime()) ||
    Number.isNaN(filter.endDate.getTime())
  ) {
    return tempRows;
  }

  const startDate = new Date(filter.startDate);
  startDate.setHours(0, 0, 0, 0);

  const endDate = new Date(filter.endDate);
  endDate.setHours(23, 59, 59, 999);

  return tempRows
    .filter((temp) => temp.date >= startDate)
    .filter((temp) => temp.date <= endDate);
}
