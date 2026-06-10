import type { ParseProgress } from '@/types/log'

interface ProgressBarProps {
  progress: ParseProgress
  status?: 'parsing' | 'done' | 'error'
  message?: string
}

const statusConfig = {
  parsing: {
    bar: 'bg-blue-500',
    text: 'text-blue-600',
    bg: 'bg-blue-50',
    label: '解析中',
  },
  done: {
    bar: 'bg-green-500',
    text: 'text-green-600',
    bg: 'bg-green-50',
    label: '解析完成',
  },
  error: {
    bar: 'bg-red-500',
    text: 'text-red-600',
    bg: 'bg-red-50',
    label: '解析失败',
  },
}

function ProgressBar({ progress, status = 'parsing', message }: ProgressBarProps) {
  const config = statusConfig[status]

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">解析进度</h3>
      </div>
      <div className="p-6">
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-slate-600">
              已处理 {progress.processed.toLocaleString()} / {progress.total.toLocaleString()} 行
            </span>
            <span className={`text-sm font-semibold ${config.text}`}>
              {progress.percentage.toFixed(1)}%
            </span>
          </div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ease-out ${config.bar}`}
              style={{ width: `${Math.min(progress.percentage, 100)}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className={`w-2.5 h-2.5 rounded-full ${config.bar} ${status === 'parsing' ? 'animate-pulse' : ''}`} />
          <span className={`text-sm font-medium ${config.text}`}>
            {config.label}
          </span>
          {message && (
            <span className="text-sm text-slate-500 ml-2">
              {message}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProgressBar
