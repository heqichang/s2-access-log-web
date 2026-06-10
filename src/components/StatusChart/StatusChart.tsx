import ReactECharts from 'echarts-for-react'
import type { StatusCategoryStat, StatusCodeStat } from '@/types/stats'

interface StatusChartProps {
  categories: StatusCategoryStat[]
  codes: StatusCodeStat[]
  title?: string
}

const categoryColors: Record<string, string> = {
  '2xx': '#22c55e',
  '3xx': '#3b82f6',
  '4xx': '#eab308',
  '5xx': '#ef4444',
}

function StatusChart({ categories, codes, title = '状态码分布' }: StatusChartProps) {
  const hasData = categories && categories.length > 0

  const pieOption = {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#e2e8f0',
      borderWidth: 1,
      textStyle: {
        color: '#334155',
      },
      formatter: (params: any) => {
        return `
          <div class="font-medium text-slate-700">${params.name}</div>
          <div class="flex items-center gap-2 mt-1">
            <span class="w-2 h-2 rounded-full" style="background-color: ${params.color}"></span>
            <span class="text-slate-600">数量:</span>
            <span class="font-semibold text-slate-900">${params.value.toLocaleString()}</span>
            <span class="text-slate-400">(${params.percent}%)</span>
          </div>
        `
      },
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      itemWidth: 12,
      itemHeight: 12,
      textStyle: {
        color: '#64748b',
        fontSize: 12,
      },
    },
    series: [
      {
        name: '状态码',
        type: 'pie',
        radius: ['50%', '70%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 6,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: false,
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 'bold',
          },
        },
        labelLine: {
          show: false,
        },
        data: hasData
          ? categories.map((cat) => ({
              value: cat.count,
              name: cat.category,
              itemStyle: {
                color: categoryColors[cat.category] || cat.color || '#94a3b8',
              },
            }))
          : [],
      },
    ],
  }

  const sortedCodes = [...codes].sort((a, b) => b.count - a.count)

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100">
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      </div>
      <div className="p-6">
        {hasData ? (
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="lg:w-1/2 h-[300px]">
              <ReactECharts
                option={pieOption}
                style={{ height: '100%', width: '100%' }}
                opts={{ renderer: 'canvas' }}
              />
            </div>
            <div className="lg:w-1/2">
              <div className="text-sm font-medium text-slate-700 mb-3">详细状态码</div>
              <div className="space-y-2 max-h-[260px] overflow-y-auto pr-2">
                {sortedCodes.map((code) => (
                  <div
                    key={code.code}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <div
                      className="w-3 h-3 rounded-sm flex-shrink-0"
                      style={{ backgroundColor: categoryColors[code.category] || '#94a3b8' }}
                    />
                    <span className="text-sm font-mono font-medium text-slate-700 w-16">
                      {code.code}
                    </span>
                    <span className="text-sm text-slate-600 flex-1 text-right">
                      {code.count.toLocaleString()}
                    </span>
                    <span className="text-xs text-slate-400 w-16 text-right">
                      {code.percentage.toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="h-[300px] flex flex-col items-center justify-center text-slate-400">
            <svg className="w-16 h-16 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-sm">暂无状态码数据</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default StatusChart
