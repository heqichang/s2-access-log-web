import { LogStatsAnalyzer } from './statsAnalyzer';
import type { LogLine } from '../types/log';

let testFailed = false;

function assert(condition: boolean, message: string): void {
  if (!condition) {
    console.error(`❌ 测试失败: ${message}`);
    testFailed = true;
    return;
  }
  console.log(`✅ ${message}`);
}

function createLogLine(
  ip: string,
  time: Date,
  method: string,
  path: string,
  status: number
): LogLine {
  return {
    ip,
    time,
    method,
    path,
    status,
    size: 100,
    referer: '',
    userAgent: '',
  };
}

function testEmptyStats(): void {
  const analyzer = new LogStatsAnalyzer();
  const stats = analyzer.getStats();

  assert(stats.totalRequests === 0, '空统计: 总请求数为 0');
  assert(stats.uniqueIps === 0, '空统计: 唯一 IP 数为 0');
  assert(stats.avgQps === 0, '空统计: 平均 QPS 为 0');
  assert(stats.peakQps === 0, '空统计: 峰值 QPS 为 0');
  assert(stats.qpsSeries.length === 0, '空统计: QPS 序列为空');
  assert(stats.topIps.length === 0, '空统计: Top IP 为空');
  assert(stats.statusCodes.length === 0, '空统计: 状态码统计为空');
  assert(stats.statusCategories.length === 0, '空统计: 状态码分类为空');
  assert(stats.methods.length === 0, '空统计: 请求方法统计为空');
  assert(stats.topUrls.length === 0, '空统计: Top URL 为空');
}

function testAddSingleLogLine(): void {
  const analyzer = new LogStatsAnalyzer();
  const time = new Date('2024-01-01T12:00:00.000Z');
  const line = createLogLine('192.168.1.1', time, 'GET', '/index.html', 200);

  analyzer.addLogLine(line);
  const stats = analyzer.getStats();

  assert(stats.totalRequests === 1, '单条日志: 总请求数为 1');
  assert(stats.uniqueIps === 1, '单条日志: 唯一 IP 数为 1');
  assert(stats.topIps.length === 1, '单条日志: Top IP 有 1 条');
  assert(stats.topIps[0].ip === '192.168.1.1', '单条日志: Top IP 正确');
  assert(stats.topIps[0].count === 1, '单条日志: Top IP 计数正确');
  assert(stats.topIps[0].percentage === 100, '单条日志: Top IP 百分比为 100%');
  assert(stats.statusCodes.length === 1, '单条日志: 状态码有 1 种');
  assert(stats.statusCodes[0].code === 200, '单条日志: 状态码正确');
  assert(stats.statusCategories.length === 1, '单条日志: 状态码分类有 1 种');
  assert(stats.statusCategories[0].category === '2xx', '单条日志: 状态码分类为 2xx');
  assert(stats.methods.length === 1, '单条日志: 请求方法有 1 种');
  assert(stats.methods[0].method === 'GET', '单条日志: 请求方法正确');
  assert(stats.topUrls.length === 1, '单条日志: Top URL 有 1 条');
  assert(stats.topUrls[0].url === '/index.html', '单条日志: Top URL 正确');
  assert(stats.startTime.getTime() === time.getTime(), '单条日志: 开始时间正确');
  assert(stats.endTime.getTime() === time.getTime(), '单条日志: 结束时间正确');
}

function testAddMultipleLogLines(): void {
  const analyzer = new LogStatsAnalyzer();

  const baseTime = new Date('2024-01-01T12:00:00.000Z').getTime();
  const lines: LogLine[] = [
    createLogLine('192.168.1.1', new Date(baseTime), 'GET', '/index.html', 200),
    createLogLine('192.168.1.2', new Date(baseTime), 'POST', '/api/login', 200),
    createLogLine('192.168.1.1', new Date(baseTime + 1000), 'GET', '/about.html', 301),
    createLogLine('192.168.1.3', new Date(baseTime + 1000), 'GET', '/not-found', 404),
    createLogLine('192.168.1.1', new Date(baseTime + 2000), 'POST', '/api/data', 500),
    createLogLine('192.168.1.2', new Date(baseTime + 2000), 'GET', '/index.html', 200),
    createLogLine('192.168.1.1', new Date(baseTime + 2000), 'GET', '/index.html', 200),
  ];

  analyzer.addLogLines(lines);
  const stats = analyzer.getStats();

  assert(stats.totalRequests === 7, '多条日志: 总请求数为 7');
  assert(stats.uniqueIps === 3, '多条日志: 唯一 IP 数为 3');
  assert(stats.qpsSeries.length === 3, '多条日志: QPS 序列有 3 个时间点');

  const qpsValues = stats.qpsSeries.map((p) => p.qps);
  assert(qpsValues[0] === 2, '多条日志: 第 1 秒 QPS 为 2');
  assert(qpsValues[1] === 2, '多条日志: 第 2 秒 QPS 为 2');
  assert(qpsValues[2] === 3, '多条日志: 第 3 秒 QPS 为 3');
  assert(stats.peakQps === 3, '多条日志: 峰值 QPS 为 3');

  const timeSpan = 2;
  const expectedAvgQps = 7 / timeSpan;
  assert(Math.abs(stats.avgQps - expectedAvgQps) < 0.001, '多条日志: 平均 QPS 计算正确');

  assert(stats.topIps[0].ip === '192.168.1.1', '多条日志: Top 1 IP 正确');
  assert(stats.topIps[0].count === 4, '多条日志: Top 1 IP 计数正确');
  assert(stats.topIps[1].ip === '192.168.1.2', '多条日志: Top 2 IP 正确');
  assert(stats.topIps[1].count === 2, '多条日志: Top 2 IP 计数正确');

  assert(stats.statusCategories.length === 4, '多条日志: 状态码分类有 4 种');

  const cat2xx = stats.statusCategories.find((c) => c.category === '2xx');
  assert(cat2xx !== undefined, '多条日志: 存在 2xx 分类');
  assert(cat2xx!.count === 4, '多条日志: 2xx 计数正确');

  const cat3xx = stats.statusCategories.find((c) => c.category === '3xx');
  assert(cat3xx !== undefined, '多条日志: 存在 3xx 分类');
  assert(cat3xx!.count === 1, '多条日志: 3xx 计数正确');

  const cat4xx = stats.statusCategories.find((c) => c.category === '4xx');
  assert(cat4xx !== undefined, '多条日志: 存在 4xx 分类');
  assert(cat4xx!.count === 1, '多条日志: 4xx 计数正确');

  const cat5xx = stats.statusCategories.find((c) => c.category === '5xx');
  assert(cat5xx !== undefined, '多条日志: 存在 5xx 分类');
  assert(cat5xx!.count === 1, '多条日志: 5xx 计数正确');

  assert(stats.methods.length === 2, '多条日志: 有 2 种请求方法');
  assert(stats.methods[0].method === 'GET', '多条日志: GET 方法数量最多');
  assert(stats.methods[0].count === 5, '多条日志: GET 方法计数正确');
  assert(stats.methods[1].method === 'POST', '多条日志: POST 方法第二');
  assert(stats.methods[1].count === 2, '多条日志: POST 方法计数正确');

  assert(stats.topUrls[0].url === '/index.html', '多条日志: Top 1 URL 正确');
  assert(stats.topUrls[0].count === 3, '多条日志: Top 1 URL 计数正确');
}

function testTopNLimit(): void {
  const analyzer = new LogStatsAnalyzer(3);
  const baseTime = new Date('2024-01-01T12:00:00.000Z');

  for (let i = 0; i < 10; i++) {
    analyzer.addLogLine(createLogLine(`192.168.1.${i}`, baseTime, 'GET', `/page${i}.html`, 200));
  }

  const stats = analyzer.getStats();

  assert(stats.topIps.length === 3, 'Top N 限制: Top IP 数量为 3');
  assert(stats.topUrls.length === 3, 'Top N 限制: Top URL 数量为 3');
  assert(stats.uniqueIps === 10, 'Top N 限制: 唯一 IP 数仍为 10');
}

function testIncrementalAdd(): void {
  const analyzer = new LogStatsAnalyzer();
  const baseTime = new Date('2024-01-01T12:00:00.000Z').getTime();

  analyzer.addLogLine(createLogLine('192.168.1.1', new Date(baseTime), 'GET', '/page1', 200));

  const stats1 = analyzer.getStats();
  assert(stats1.totalRequests === 1, '增量添加: 第 1 次添加后总请求数为 1');

  analyzer.addLogLine(createLogLine('192.168.1.2', new Date(baseTime + 1000), 'POST', '/page2', 200));

  const stats2 = analyzer.getStats();
  assert(stats2.totalRequests === 2, '增量添加: 第 2 次添加后总请求数为 2');
  assert(stats2.uniqueIps === 2, '增量添加: 唯一 IP 数为 2');

  analyzer.addLogLines([
    createLogLine('192.168.1.3', new Date(baseTime + 2000), 'GET', '/page3', 404),
    createLogLine('192.168.1.1', new Date(baseTime + 3000), 'GET', '/page1', 200),
  ]);

  const stats3 = analyzer.getStats();
  assert(stats3.totalRequests === 4, '增量添加: 批量添加后总请求数为 4');
  assert(stats3.uniqueIps === 3, '增量添加: 唯一 IP 数为 3');
}

function testReset(): void {
  const analyzer = new LogStatsAnalyzer();
  const time = new Date('2024-01-01T12:00:00.000Z');

  analyzer.addLogLine(createLogLine('192.168.1.1', time, 'GET', '/index.html', 200));
  assert(analyzer.getStats().totalRequests === 1, '重置前: 有数据');

  analyzer.reset();
  const stats = analyzer.getStats();

  assert(stats.totalRequests === 0, '重置后: 总请求数为 0');
  assert(stats.uniqueIps === 0, '重置后: 唯一 IP 数为 0');
  assert(stats.qpsSeries.length === 0, '重置后: QPS 序列为空');
  assert(stats.topIps.length === 0, '重置后: Top IP 为空');
}

function testStatusCodeCategories(): void {
  const analyzer = new LogStatsAnalyzer();
  const time = new Date('2024-01-01T12:00:00.000Z');

  const testCases = [
    { code: 200, expected: '2xx' },
    { code: 299, expected: '2xx' },
    { code: 301, expected: '3xx' },
    { code: 399, expected: '3xx' },
    { code: 400, expected: '4xx' },
    { code: 499, expected: '4xx' },
    { code: 500, expected: '5xx' },
    { code: 599, expected: '5xx' },
  ];

  for (const tc of testCases) {
    analyzer.addLogLine(createLogLine('127.0.0.1', time, 'GET', '/test', tc.code));
  }

  const stats = analyzer.getStats();
  assert(stats.statusCodes.length === 8, '状态码分类: 8 个不同状态码');

  for (const tc of testCases) {
    const codeStat = stats.statusCodes.find((s) => s.code === tc.code);
    assert(codeStat !== undefined, `状态码分类: ${tc.code} 存在`);
    assert(codeStat!.category === tc.expected, `状态码分类: ${tc.code} 分类为 ${tc.expected}`);
  }
}

function testQpsSeriesOrder(): void {
  const analyzer = new LogStatsAnalyzer();
  const baseTime = new Date('2024-01-01T12:00:05.000Z').getTime();

  analyzer.addLogLine(createLogLine('1.1.1.1', new Date(baseTime + 3000), 'GET', '/', 200));
  analyzer.addLogLine(createLogLine('1.1.1.1', new Date(baseTime + 1000), 'GET', '/', 200));
  analyzer.addLogLine(createLogLine('1.1.1.1', new Date(baseTime + 2000), 'GET', '/', 200));
  analyzer.addLogLine(createLogLine('1.1.1.1', new Date(baseTime), 'GET', '/', 200));

  const stats = analyzer.getStats();

  assert(stats.qpsSeries.length === 4, 'QPS 排序: 有 4 个时间点');

  let isSorted = true;
  for (let i = 1; i < stats.qpsSeries.length; i++) {
    if (stats.qpsSeries[i].timestamp < stats.qpsSeries[i - 1].timestamp) {
      isSorted = false;
      break;
    }
  }
  assert(isSorted, 'QPS 排序: 时间戳按升序排列');
}

function testPercentageSum(): void {
  const analyzer = new LogStatsAnalyzer();
  const time = new Date('2024-01-01T12:00:00.000Z');

  for (let i = 0; i < 5; i++) {
    analyzer.addLogLine(createLogLine(`10.0.0.${i}`, time, i % 2 === 0 ? 'GET' : 'POST', `/url${i}`, 200 + i * 100));
  }

  const stats = analyzer.getStats();

  const methodSum = stats.methods.reduce((sum, m) => sum + m.percentage, 0);
  assert(Math.abs(methodSum - 100) < 0.01, '百分比验证: 方法百分比总和约为 100%');

  const ipSum = stats.topIps.reduce((sum, ip) => sum + ip.percentage, 0);
  assert(ipSum <= 100, '百分比验证: Top IP 百分比总和不超过 100%');

  const categorySum = stats.statusCategories.reduce((sum, cat) => sum + cat.percentage, 0);
  assert(Math.abs(categorySum - 100) < 0.01, '百分比验证: 状态码分类百分比总和约为 100%');
}

export function runStatsTests(): boolean {
  testFailed = false;

  console.log('🧪 开始运行统计分析器测试...\n');

  console.log('📋 空统计测试:');
  testEmptyStats();

  console.log('\n📋 单条日志测试:');
  testAddSingleLogLine();

  console.log('\n📋 多条日志测试:');
  testAddMultipleLogLines();

  console.log('\n📋 Top N 限制测试:');
  testTopNLimit();

  console.log('\n📋 增量添加测试:');
  testIncrementalAdd();

  console.log('\n📋 重置功能测试:');
  testReset();

  console.log('\n📋 状态码分类测试:');
  testStatusCodeCategories();

  console.log('\n📋 QPS 排序测试:');
  testQpsSeriesOrder();

  console.log('\n📋 百分比验证测试:');
  testPercentageSum();

  if (testFailed) {
    console.log('\n❌ 部分测试失败!');
  } else {
    console.log('\n🎉 所有测试通过!');
  }

  return !testFailed;
}
