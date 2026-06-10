import type { UrlStat } from '@/types/stats'

interface TopUrlListProps {
  data: UrlStat[]
  title?: string
}

function getRankStyle(rank: number): { bg: string; text: string; ring?: string } {
  if (rank === 1) {
    return { bg: 'bg-amber-500', text: 'text-white', ring: 'ring-2 ring-amber-200' }
  }
  if (rank === 2) {
    return { bg: 'bg-slate-400', text: 'text-white', ring: 'ring-2 ring-slate-200' }
  }
  if (rank === 3) {
    return { bg: 'bg-orange-400', text: 'text-white', ring: 'ring-2 ring-orange-200' }
  }
  return { bg: 'bg-slate-100', text: 'text-slate-500' }
}

function TopUrlList({ data, title = 'Top 10 热门 URL' }: TopUrlListProps) {
  const sortedData = [...data].sort((a, b) => b.count - a.count).slice(0, 10)
  const maxCount = sortedData.length > 0 ? sortedData[0].count : 0

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">{title}</h3>
      </div>
      <div className="p-6">
        {sortedData.length > 0 ? (
          <div className="space-y-3">
            {sortedData.map((item, index) => {
              const rank = index + 1
              const rankStyle = getRankStyle(rank)
              const barPercentage = maxCount > 0 ? (item.count / maxCount) * 100 : 0

              return (
                <div key={item.url} className="group">
                  <div className="flex items-center gap-3 mb-1.5">
                    <div
                      className={`
                        w-7 h-7 rounded-full flex items-center justify-center
                        text-xs font-bold flex-shrink-0 ${rankStyle.bg} ${rankStyle.text}
                        ${rankStyle.ring || ''}
                      `}
                    >
                      {rank}
                    </div>
                    <span
                      className="text-sm font-mono text-slate-700 flex-1 truncate group-hover:text-primary-600 transition-colors"
                      title={item.url}
                    >
                      {item.url}
                    </span>
                    <span className="text-sm font-semibold text-slate-900 flex-shrink-0">
                      {item.count.toLocaleString()}
                    </span>
                    <span className="text-xs text-slate-400 w-14 text-right flex-shrink-0">
                      {item.percentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden ml-10">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ease-out ${
                        rank <= 3 ? 'bg-primary-500' : 'bg-slate-300'
                      }`}
                      style={{ width: `${barPercentage}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="py-12 flex flex-col items-center justify-center text-slate-400">
            <svg className="w-16 h-16 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            <p className="text-sm">暂无 URL 数据</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default TopUrlList
