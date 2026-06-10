import type { LogLine, LogFormat, ParseProgress } from '../types/log';

export const NGINX_COMMON_REGEX = /^(\S+) \S+ \S+ \[([^\]]+)\] "([^"]*)" (\d+) (\d+|-)$/;

export const NGINX_COMBINED_REGEX = /^(\S+) \S+ \S+ \[([^\]]+)\] "([^"]*)" (\d+) (\d+|-) "([^"]*)" "([^"]*)"$/;

const MONTH_MAP: Record<string, number> = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
  Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
};

function parseNginxTime(timeStr: string): Date | null {
  const match = timeStr.match(/^(\d{2})\/(\w{3})\/(\d{4}):(\d{2}):(\d{2}):(\d{2}) ([+-]\d{4})$/);
  if (!match) return null;

  const [, day, monthStr, year, hour, minute, second, tz] = match;
  const month = MONTH_MAP[monthStr];
  if (month === undefined) return null;

  const tzSign = tz[0] === '+' ? 1 : -1;
  const tzHours = parseInt(tz.slice(1, 3), 10);
  const tzMinutes = parseInt(tz.slice(3, 5), 10);
  const tzOffsetMs = tzSign * (tzHours * 60 + tzMinutes) * 60 * 1000;

  const date = new Date(
    parseInt(year, 10),
    month,
    parseInt(day, 10),
    parseInt(hour, 10),
    parseInt(minute, 10),
    parseInt(second, 10)
  );

  const localOffset = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - localOffset - tzOffsetMs);
}

function parseRequest(requestStr: string): { method: string; path: string } | null {
  const parts = requestStr.split(' ');
  if (parts.length < 2) return null;
  return { method: parts[0], path: parts[1] };
}

export function parseLogLine(line: string, format: LogFormat): LogLine | null {
  if (!line || line.trim().length === 0) return null;

  let regex: RegExp;
  if (format === 'combined') {
    regex = NGINX_COMBINED_REGEX;
  } else if (format === 'common') {
    regex = NGINX_COMMON_REGEX;
  } else {
    return null;
  }

  const match = line.match(regex);
  if (!match) return null;

  const ip = match[1];
  const timeStr = match[2];
  const requestStr = match[3];
  const status = parseInt(match[4], 10);
  const sizeStr = match[5];
  const size = sizeStr === '-' ? 0 : parseInt(sizeStr, 10);

  const time = parseNginxTime(timeStr);
  if (!time) return null;

  const request = parseRequest(requestStr);
  if (!request) return null;

  let referer = '';
  let userAgent = '';

  if (format === 'combined' && match.length >= 7) {
    referer = match[6];
    userAgent = match[7];
  }

  return {
    ip,
    time,
    method: request.method,
    path: request.path,
    status,
    size,
    referer,
    userAgent,
  };
}

export function detectFormat(line: string): LogFormat | null {
  if (!line || line.trim().length === 0) return null;

  if (NGINX_COMBINED_REGEX.test(line)) {
    return 'combined';
  }
  if (NGINX_COMMON_REGEX.test(line)) {
    return 'common';
  }
  return null;
}

export function parseLogStream(
  content: string,
  format: LogFormat,
  onProgress?: (progress: ParseProgress) => void
): LogLine[] {
  const lines = content.split('\n');
  const total = lines.length;
  const results: LogLine[] = [];
  let actualFormat = format;

  if (actualFormat === 'auto') {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.length === 0) continue;
      const detected = detectFormat(line);
      if (detected) {
        actualFormat = detected;
        break;
      }
    }
    if (actualFormat === 'auto') {
      return [];
    }
  }

  const progressInterval = 1000;

  for (let i = 0; i < total; i++) {
    const line = lines[i].trim();
    if (line.length === 0) continue;

    const parsed = parseLogLine(line, actualFormat);
    if (parsed) {
      results.push(parsed);
    }

    if (onProgress && (i + 1) % progressInterval === 0) {
      onProgress({
        processed: i + 1,
        total,
        percentage: ((i + 1) / total) * 100,
      });
    }
  }

  if (onProgress) {
    onProgress({
      processed: total,
      total,
      percentage: 100,
    });
  }

  return results;
}
