import { useState, useCallback, useRef } from 'react'
import type { LogFormat, ParseProgress } from '@/types/log'
import type { LogStats } from '@/types/stats'
import { parseLogStream, detectFormat } from '@/utils/logParser'
import { LogStatsAnalyzer } from '@/utils/statsAnalyzer'
import { LogInput } from '@/components/LogInput'
import { ProgressBar } from '@/components/ProgressBar'
import { StatsOverview } from '@/components/StatsOverview'
import { QpsChart } from '@/components/QpsChart'
import { TopIpList } from '@/components/TopIpList'
import { StatusChart } from '@/components/StatusChart'
import { MethodChart } from '@/components/MethodChart'
import { TopUrlList } from '@/components/TopUrlList'

type AppState = 'idle' | 'parsing' | 'completed' | 'empty'

const initialProgress: ParseProgress = {
  processed: 0,
  total: 0,
  percentage: 0,
}

function App() {
  const [appState, setAppState] = useState<AppState>('idle')
  const [stats, setStats] = useState<LogStats | null>(null)
  const [progress, setProgress] = useState<ParseProgress>(initialProgress)
  const [error, setError] = useState<string | null>(null)
  const [parseInfo, setParseInfo] = useState<{ totalLines: number; validLines: number } | null>(null)

  const lastProgressUpdate = useRef<number>(0)
  const animationFrameRef = useRef<number | null>(null)

  const handleParse = useCallback(async (content: string, format: LogFormat) => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }

    setAppState('parsing')
    setProgress(initialProgress)
    setError(null)
    setParseInfo(null)
    lastProgressUpdate.current = 0

    try {
      const trimmedContent = content.trim()
      if (!trimmedContent) {
        setError('输入内容为空，请提供有效的日志数据')
        setAppState('idle')
        return
      }

      const lines = trimmedContent.split('\n')
      const total = lines.length
      
      if (total === 0) {
        setError('未找到有效日志行')
        setAppState('idle')
        return
      }

      const actualFormat = format === 'auto' ? detectFormat(lines.find(l => l.trim()) || '') : format

      if (!actualFormat) {
        setError('无法识别日志格式。请检查日志格式是否正确，或手动选择日志格式。支持的格式：Nginx combined、Nginx common')
        setAppState('idle')
        return
      }

      const analyzer = new LogStatsAnalyzer(10)
      const batchSize = total <= 100 ? total : Math.max(100, Math.floor(total / 50))
      let processed = 0
      let validCount = 0

      const processBatch = () => {
        const end = Math.min(processed + batchSize, total)
        const batchLines: string[] = []

        for (let i = processed; i < end; i++) {
          const line = lines[i].trim()
          if (line.length > 0) {
            batchLines.push(line)
          }
        }

        const batchResults = parseLogStream(batchLines.join('\n'), actualFormat)
        validCount += batchResults.length
        analyzer.addLogLines(batchResults)
        processed = end

        const now = Date.now()
        if (now - lastProgressUpdate.current >= 50 || processed >= total) {
          setProgress({
            processed,
            total,
            percentage: (processed / total) * 100,
          })
          lastProgressUpdate.current = now
        }

        if (processed < total) {
          animationFrameRef.current = requestAnimationFrame(processBatch)
        } else {
          const result = analyzer.getStats()
          setStats(result)
          setParseInfo({ totalLines: total, validLines: validCount })
          
          if (validCount === 0) {
            setError('未能解析出任何有效日志。请检查日志格式是否正确，或尝试选择其他日志格式。')
            setAppState('idle')
          } else if (validCount < total && total > 1) {
            setError(`共 ${total} 行日志，成功解析 ${validCount} 行，${total - validCount} 行格式不匹配已跳过。`)
            setAppState('completed')
          } else {
            setAppState('completed')
          }
        }
      }

      animationFrameRef.current = requestAnimationFrame(processBatch)
    } catch (err) {
      setError(err instanceof Error ? `解析失败: ${err.message}` : '解析失败，请检查日志格式')
      setAppState('idle')
    }
  }, [])

  const handleReset = useCallback(() => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
    setAppState('idle')
    setStats(null)
    setProgress(initialProgress)
    setError(null)
    setParseInfo(null)
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-slate-800 text-white shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold">Access Log Analyzer</h1>
                <p className="text-sm text-slate-400">Nginx 日志分析工具</p>
              </div>
            </div>
            {appState === 'completed' && (
              <button
                onClick={handleReset}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                重新上传
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 sm:py-8">
        {error && appState === 'idle' && (
          <div className="max-w-2xl mx-auto mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>{error}</div>
            </div>
          </div>
        )}

        {error && appState === 'completed' && (
          <div className="max-w-7xl mx-auto mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>{error}</div>
            </div>
          </div>
        )}

        {appState === 'idle' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <LogInput onParse={handleParse} isParsing={false} />
            
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-green-800">数据安全，100% 本地处理</h3>
                  <p className="text-sm text-green-600 mt-1">
                    所有日志分析都在您的浏览器本地完成，数据不会上传到任何服务器，保障您的日志数据安全。
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {appState === 'parsing' && (
          <div className="max-w-2xl mx-auto">
            <ProgressBar progress={progress} status="parsing" />
          </div>
        )}

        {appState === 'completed' && stats && (
          <div className="space-y-6">
            {parseInfo && parseInfo.validLines > 0 && (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm text-slate-600">
                共 {parseInfo.totalLines.toLocaleString()} 行日志，成功解析 {parseInfo.validLines.toLocaleString()} 行
              </div>
            )}
            <div>
              <StatsOverview stats={stats} />
            </div>

            <div>
              <QpsChart data={stats.qpsSeries} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TopIpList data={stats.topIps} />
              <StatusChart categories={stats.statusCategories} codes={stats.statusCodes} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <MethodChart data={stats.methods} />
              <TopUrlList data={stats.topUrls} />
            </div>
          </div>
        )}
      </main>

      <footer className="bg-slate-100 border-t border-slate-200 py-4">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="text-sm text-slate-500">
              &copy; {new Date().getFullYear()} Access Log Analyzer
            </p>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              100% 本地处理，数据不上传
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
