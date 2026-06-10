import type { LogLine } from '../types/log';
import type {
  LogStats,
  QpsDataPoint,
  IpStat,
  StatusCodeStat,
  StatusCategoryStat,
  MethodStat,
  UrlStat,
} from '../types/stats';

const STATUS_CATEGORIES: { category: string; min: number; max: number; color: string }[] = [
  { category: '2xx', min: 200, max: 299, color: '#22c55e' },
  { category: '3xx', min: 300, max: 399, color: '#3b82f6' },
  { category: '4xx', min: 400, max: 499, color: '#eab308' },
  { category: '5xx', min: 500, max: 599, color: '#ef4444' },
];

function getStatusCategory(code: number): string {
  for (const cat of STATUS_CATEGORIES) {
    if (code >= cat.min && code <= cat.max) {
      return cat.category;
    }
  }
  return 'other';
}

function getCategoryColor(category: string): string {
  const cat = STATUS_CATEGORIES.find((c) => c.category === category);
  return cat?.color ?? '#9ca3af';
}

export class LogStatsAnalyzer {
  private topN: number;
  private totalRequests: number;
  private qpsMap: Map<number, number>;
  private ipMap: Map<string, number>;
  private statusCodeMap: Map<number, number>;
  private methodMap: Map<string, number>;
  private urlMap: Map<string, number>;
  private earliestTime: Date | null;
  private latestTime: Date | null;

  constructor(topN: number = 10) {
    this.topN = topN;
    this.totalRequests = 0;
    this.qpsMap = new Map();
    this.ipMap = new Map();
    this.statusCodeMap = new Map();
    this.methodMap = new Map();
    this.urlMap = new Map();
    this.earliestTime = null;
    this.latestTime = null;
  }

  addLogLine(line: LogLine): void {
    if (!line || !line.time) return;

    this.totalRequests++;

    const timestamp = Math.floor(line.time.getTime() / 1000);
    this.qpsMap.set(timestamp, (this.qpsMap.get(timestamp) ?? 0) + 1);

    this.ipMap.set(line.ip, (this.ipMap.get(line.ip) ?? 0) + 1);
    this.statusCodeMap.set(line.status, (this.statusCodeMap.get(line.status) ?? 0) + 1);
    this.methodMap.set(line.method, (this.methodMap.get(line.method) ?? 0) + 1);
    this.urlMap.set(line.path, (this.urlMap.get(line.path) ?? 0) + 1);

    if (!this.earliestTime || line.time < this.earliestTime) {
      this.earliestTime = line.time;
    }
    if (!this.latestTime || line.time > this.latestTime) {
      this.latestTime = line.time;
    }
  }

  addLogLines(lines: LogLine[]): void {
    for (const line of lines) {
      this.addLogLine(line);
    }
  }

  private buildQpsSeries(): QpsDataPoint[] {
    const timestamps = Array.from(this.qpsMap.keys()).sort((a, b) => a - b);
    return timestamps.map((ts) => {
      const date = new Date(ts * 1000);
      const time = date.toTimeString().slice(0, 8);
      return {
        time,
        timestamp: ts,
        qps: this.qpsMap.get(ts) ?? 0,
      };
    });
  }

  private buildTopIps(): IpStat[] {
    const entries = Array.from(this.ipMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, this.topN);

    return entries.map(([ip, count]) => ({
      ip,
      count,
      percentage: this.totalRequests > 0 ? (count / this.totalRequests) * 100 : 0,
    }));
  }

  private buildStatusCodes(): StatusCodeStat[] {
    const entries = Array.from(this.statusCodeMap.entries()).sort((a, b) => a[0] - b[0]);

    return entries.map(([code, count]) => ({
      code,
      count,
      percentage: this.totalRequests > 0 ? (count / this.totalRequests) * 100 : 0,
      category: getStatusCategory(code),
    }));
  }

  private buildStatusCategories(): StatusCategoryStat[] {
    const categoryCounts = new Map<string, number>();

    for (const [code, count] of this.statusCodeMap) {
      const category = getStatusCategory(code);
      categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + count);
    }

    const result: StatusCategoryStat[] = [];
    for (const cat of STATUS_CATEGORIES) {
      const count = categoryCounts.get(cat.category) ?? 0;
      if (count > 0 || categoryCounts.has(cat.category)) {
        result.push({
          category: cat.category,
          count,
          percentage: this.totalRequests > 0 ? (count / this.totalRequests) * 100 : 0,
          color: cat.color,
        });
      }
    }

    for (const [category, count] of categoryCounts) {
      if (!STATUS_CATEGORIES.find((c) => c.category === category)) {
        result.push({
          category,
          count,
          percentage: this.totalRequests > 0 ? (count / this.totalRequests) * 100 : 0,
          color: getCategoryColor(category),
        });
      }
    }

    return result;
  }

  private buildMethods(): MethodStat[] {
    const entries = Array.from(this.methodMap.entries()).sort((a, b) => b[1] - a[1]);

    return entries.map(([method, count]) => ({
      method,
      count,
      percentage: this.totalRequests > 0 ? (count / this.totalRequests) * 100 : 0,
    }));
  }

  private buildTopUrls(): UrlStat[] {
    const entries = Array.from(this.urlMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, this.topN);

    return entries.map(([url, count]) => ({
      url,
      count,
      percentage: this.totalRequests > 0 ? (count / this.totalRequests) * 100 : 0,
    }));
  }

  getStats(): LogStats {
    if (this.totalRequests === 0 || !this.earliestTime || !this.latestTime) {
      return {
        totalRequests: 0,
        uniqueIps: 0,
        avgQps: 0,
        peakQps: 0,
        startTime: new Date(),
        endTime: new Date(),
        qpsSeries: [],
        topIps: [],
        statusCodes: [],
        statusCategories: [],
        methods: [],
        topUrls: [],
      };
    }

    const qpsSeries = this.buildQpsSeries();
    const peakQps = qpsSeries.length > 0 ? Math.max(...qpsSeries.map((p) => p.qps)) : 0;

    const timeSpanSeconds =
      (this.latestTime.getTime() - this.earliestTime.getTime()) / 1000;
    const avgQps = timeSpanSeconds > 0 ? this.totalRequests / timeSpanSeconds : 0;

    return {
      totalRequests: this.totalRequests,
      uniqueIps: this.ipMap.size,
      avgQps,
      peakQps,
      startTime: this.earliestTime,
      endTime: this.latestTime,
      qpsSeries,
      topIps: this.buildTopIps(),
      statusCodes: this.buildStatusCodes(),
      statusCategories: this.buildStatusCategories(),
      methods: this.buildMethods(),
      topUrls: this.buildTopUrls(),
    };
  }

  reset(): void {
    this.totalRequests = 0;
    this.qpsMap.clear();
    this.ipMap.clear();
    this.statusCodeMap.clear();
    this.methodMap.clear();
    this.urlMap.clear();
    this.earliestTime = null;
    this.latestTime = null;
  }
}
