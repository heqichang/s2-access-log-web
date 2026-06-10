export interface LogLine {
  ip: string;
  time: Date;
  method: string;
  path: string;
  status: number;
  size: number;
  referer: string;
  userAgent: string;
}

export type LogFormat = 'combined' | 'common' | 'auto';

export interface ParseProgress {
  processed: number;
  total: number;
  percentage: number;
}
