import ReactECharts from 'echarts-for-react'
import type { MethodStat } from '@/types/stats'

interface MethodChartProps {
  data: MethodStat[]
  title?: string
}

const methodColors: Record<string, string> = {
  GET: '#22c55e',
  POST: '#3b82f6',
  PUT: '#eab308',
  DELETE: '#ef4444',
  PATCH: '#8b5cf6',
  HEAD: '#06b6d4',
  OPTIONS: '#64748b',
}

function MethodChart({ data, title = '请求方法分布' }: MethodChartProps) {
  const hasData = data && data.length > 0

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
        name: '请求方法',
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
          ? data.map((item) => ({
              value: item.count,
              name: item.method,
              itemStyle: {
                color: methodColors[item.method] || '#94a3b8',
              },
            }))
          : [],
      },
    ],
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">{title}</h3>
      </div>
      <div className="p-6">
        {hasData ? (
          <div className="h-[300px]">
            <ReactECharts
              option={pieOption}
              style={{ height: '100%', width: '100%' }}
              opts={{ renderer: 'canvas' }}
            />
          </div>
        ) : (
          <div className="h-[300px] flex flex-col items-center justify-center text-slate-400">
            <svg className="w-16 h-16 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-sm">暂无请求方法数据</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default MethodChart
