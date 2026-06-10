import { parseLogLine, detectFormat, parseLogStream, NGINX_COMBINED_REGEX, NGINX_COMMON_REGEX } from './logParser';
import type { LogLine, ParseProgress } from '../types/log';

const COMBINED_LOG_LINE = '127.0.0.1 - - [10/Oct/2000:13:55:36 -0700] "GET /apache_pb.gif HTTP/1.0" 200 2326 "http://www.example.com/start.html" "Mozilla/4.08 [en] (Win98; I ;Nav)"';

const COMMON_LOG_LINE = '127.0.0.1 - - [10/Oct/2000:13:55:36 -0700] "GET /apache_pb.gif HTTP/1.0" 200 2326';

let testFailed = false;

function assert(condition: boolean, message: string): void {
  if (!condition) {
    console.error(`❌ 测试失败: ${message}`);
    testFailed = true;
    return;
  }
  console.log(`✅ ${message}`);
}

function testCombinedRegex(): void {
  const match = COMBINED_LOG_LINE.match(NGINX_COMBINED_REGEX);
  assert(match !== null, 'COMBINED 正则匹配成功');
  assert(match![1] === '127.0.0.1', 'IP 地址正确');
  assert(match![2] === '10/Oct/2000:13:55:36 -0700', '时间字符串正确');
  assert(match![3] === 'GET /apache_pb.gif HTTP/1.0', '请求字符串正确');
  assert(match![4] === '200', '状态码正确');
  assert(match![5] === '2326', '响应大小正确');
  assert(match![6] === 'http://www.example.com/start.html', 'Referer 正确');
  assert(match![7] === 'Mozilla/4.08 [en] (Win98; I ;Nav)', 'User-Agent 正确');
}

function testCommonRegex(): void {
  const match = COMMON_LOG_LINE.match(NGINX_COMMON_REGEX);
  assert(match !== null, 'COMMON 正则匹配成功');
  assert(match![1] === '127.0.0.1', 'IP 地址正确');
  assert(match![2] === '10/Oct/2000:13:55:36 -0700', '时间字符串正确');
  assert(match![3] === 'GET /apache_pb.gif HTTP/1.0', '请求字符串正确');
  assert(match![4] === '200', '状态码正确');
  assert(match![5] === '2326', '响应大小正确');
}

function testParseLogLineCombined(): void {
  const result = parseLogLine(COMBINED_LOG_LINE, 'combined');
  assert(result !== null, 'parseLogLine combined 格式解析成功');
  
  const log = result as LogLine;
  assert(log.ip === '127.0.0.1', '解析后 IP 正确');
  assert(log.method === 'GET', '解析后方法正确');
  assert(log.path === '/apache_pb.gif', '解析后路径正确');
  assert(log.status === 200, '解析后状态码正确');
  assert(log.size === 2326, '解析后大小正确');
  assert(log.referer === 'http://www.example.com/start.html', '解析后 Referer 正确');
  assert(log.userAgent === 'Mozilla/4.08 [en] (Win98; I ;Nav)', '解析后 User-Agent 正确');
  assert(log.time instanceof Date, '时间是 Date 对象');
  assert(log.time.toISOString() === '2000-10-10T20:55:36.000Z', 'UTC 时间正确');
  assert(log.time.getUTCFullYear() === 2000, 'UTC 年份正确');
  assert(log.time.getUTCMonth() === 9, 'UTC 月份正确 (10月)');
  assert(log.time.getUTCDate() === 10, 'UTC 日期正确');
  assert(log.time.getUTCHours() === 20, 'UTC 小时正确');
  assert(log.time.getUTCMinutes() === 55, 'UTC 分钟正确');
  assert(log.time.getUTCSeconds() === 36, 'UTC 秒数正确');
}

function testParseLogLineCommon(): void {
  const result = parseLogLine(COMMON_LOG_LINE, 'common');
  assert(result !== null, 'parseLogLine common 格式解析成功');
  
  const log = result as LogLine;
  assert(log.ip === '127.0.0.1', '解析后 IP 正确');
  assert(log.method === 'GET', '解析后方法正确');
  assert(log.path === '/apache_pb.gif', '解析后路径正确');
  assert(log.status === 200, '解析后状态码正确');
  assert(log.size === 2326, '解析后大小正确');
  assert(log.referer === '', 'common 格式 Referer 为空');
  assert(log.userAgent === '', 'common 格式 User-Agent 为空');
}

function testDetectFormat(): void {
  const combinedFormat = detectFormat(COMBINED_LOG_LINE);
  assert(combinedFormat === 'combined', 'detectFormat 正确识别 combined 格式');
  
  const commonFormat = detectFormat(COMMON_LOG_LINE);
  assert(commonFormat === 'common', 'detectFormat 正确识别 common 格式');
  
  const nullFormat = detectFormat('invalid line');
  assert(nullFormat === null, 'detectFormat 对无效行返回 null');
  
  const emptyFormat = detectFormat('');
  assert(emptyFormat === null, 'detectFormat 对空行返回 null');
}

function testEmptyAndInvalidLines(): void {
  const emptyResult = parseLogLine('', 'combined');
  assert(emptyResult === null, '空行返回 null');
  
  const whitespaceResult = parseLogLine('   ', 'common');
  assert(whitespaceResult === null, '空白行返回 null');
  
  const invalidResult = parseLogLine('this is not a log line', 'combined');
  assert(invalidResult === null, '无效格式行返回 null');
}

function testParseLogStream(): void {
  const lines = [
    COMBINED_LOG_LINE,
    '',
    'invalid line',
    COMBINED_LOG_LINE,
    COMMON_LOG_LINE,
  ].join('\n');

  const progressCalls: ParseProgress[] = [];
  const onProgress = (progress: ParseProgress) => {
    progressCalls.push(progress);
  };

  const results = parseLogStream(lines, 'combined', onProgress);
  assert(results.length === 2, 'parseLogStream 正确解析有效行，跳过无效行');
  assert(results[0].ip === '127.0.0.1', '解析结果正确');
  assert(progressCalls.length > 0, '进度回调被调用');
  assert(progressCalls[progressCalls.length - 1].percentage === 100, '最终进度为 100%');
}

function testAutoFormat(): void {
  const lines = [
    COMBINED_LOG_LINE,
    COMBINED_LOG_LINE,
  ].join('\n');

  const results = parseLogStream(lines, 'auto');
  assert(results.length === 2, 'auto 格式能正确解析 combined 日志');
  assert(results[0].referer !== '', 'auto 检测到 combined 格式后正确解析 referer');
}

function testSizeWithDash(): void {
  const line = '127.0.0.1 - - [10/Oct/2000:13:55:36 -0700] "GET /test HTTP/1.0" 200 -';
  const result = parseLogLine(line, 'common');
  assert(result !== null, '大小为 - 的行能解析');
  assert(result!.size === 0, '大小为 - 时解析为 0');
}

export function runTests(): boolean {
  testFailed = false;
  
  console.log('🧪 开始运行日志解析器测试...\n');
  
  console.log('📋 正则表达式测试:');
  testCombinedRegex();
  testCommonRegex();
  
  console.log('\n📋 parseLogLine 测试:');
  testParseLogLineCombined();
  testParseLogLineCommon();
  testEmptyAndInvalidLines();
  testSizeWithDash();
  
  console.log('\n📋 detectFormat 测试:');
  testDetectFormat();
  
  console.log('\n📋 parseLogStream 测试:');
  testParseLogStream();
  testAutoFormat();
  
  if (testFailed) {
    console.log('\n❌ 部分测试失败!');
  } else {
    console.log('\n🎉 所有测试通过!');
  }
  
  return !testFailed;
}
