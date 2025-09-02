export const toUTCPlus5 = (utcDateStr: Date | string) => {
  const date = new Date(utcDateStr);

  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Karachi', // UTC+5
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  // Format returns "12/08/2025, 17:59" → clean it up
  const parts = formatter.formatToParts(date);
  const getPart = (type: string) => parts.find(p => p.type === type)?.value;

  const year = getPart('year');
  const month = getPart('month');
  const day = getPart('day');
  const hour = getPart('hour');
  const minute = getPart('minute');

  return `${year}-${month}-${day} ${hour}:${minute}`;
};
