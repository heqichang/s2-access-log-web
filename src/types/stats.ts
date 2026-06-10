export interface QpsDataPoint {
  time: string;
  timestamp: number;
  qps: number;
}

export interface IpStat {
  ip: string;
  count: number;
  percentage: number;
}

export interface StatusCodeStat {
  code: number;
  count: number;
  percentage: number;
  category: string;
}

export interface StatusCategoryStat {
  category: string;
  count: number;
  percentage: number;
  color: string;
}

export interface MethodStat {
  method: string;
  count: number;
  percentage: number;
}

export interface UrlStat {
  url: string;
  count: number;
  percentage: number;
}

export interface LogStats {
  totalRequests: number;
  uniqueIps: number;
  avgQps: number;
  peakQps: number;
  startTime: Date;
  endTime: Date;
  qpsSeries: QpsDataPoint[];
  topIps: IpStat[];
  statusCodes: StatusCodeStat[];
  statusCategories: StatusCategoryStat[];
  methods: MethodStat[];
  topUrls: UrlStat[];
}
