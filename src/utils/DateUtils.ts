import { format } from 'date-fns';

export function fetchDateFromString(dateString: String): Date {
  let dateTimeSplit: string[] = dateString.split(' ');
  let datePart: string = dateTimeSplit[1];
  let timePart: string = dateTimeSplit[2];
  let dateParsed: string[] = datePart.split('/');
  let timeParsed: string[] = timePart.split(':');
  return new Date(
    +dateParsed[2],
    +dateParsed[1] - 1,
    +dateParsed[0],
    +timeParsed[0],
    +timeParsed[1]
  );
}

export function getTodayRange(): { start: string; end: string } {
  const today = new Date();

  return {
    start: format(today, 'yyyy-MM-dd'),
    end: format(today, 'yyyy-MM-dd'),
  };
}

export function getLastWeekRange(): { start: string; end: string } {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - 6);

  return {
    start: format(startDate, 'yyyy-MM-dd'),
    end: format(endDate, 'yyyy-MM-dd'),
  };
}

export function getLastMonthRange(): { start: string; end: string } {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - 29);

  return {
    start: format(startDate, 'yyyy-MM-dd'),
    end: format(endDate, 'yyyy-MM-dd'),
  };
}
