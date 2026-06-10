import ReactECharts from 'echarts-for-react'
import type { QpsDataPoint } from '@/types/stats'

interface QpsChartProps {
  data: QpsDataPoint[]
  title?: string
}

function QpsChart({ data, title = 'QPS 趋势' }: QpsChartProps) {
  const hasData = data && data.length > 0

  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#e2e8f0',
      borderWidth: 1,
      textStyle: {
        color: '#334155',
      },
      formatter: (params: any) => {
        const point = params[0]
        return `
          <div class="font-medium text-slate-700">${point.axisValueLabel}</div>
          <div class="flex items-center gap-2 mt-1">
            <span class="w-2 h-2 rounded-full bg-primary-500"></span>
            <span class="text-slate-600">QPS:</span>
            <span class="font-semibold text-slate-900">${point.value}</span>
          </div>
        `
      },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '40px',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: hasData ? data.map((item) => item.time) : [],
      axisLine: {
        lineStyle: {
          color: '#e2e8f0',
        },
      },
      axisLabel: {
        color: '#64748b',
        fontSize: 12,
      },
      axisTick: {
        show: false,
      },
    },
    yAxis: {
      type: 'value',
      name: 'QPS',
      nameTextStyle: {
        color: '#64748b',
        fontSize: 12,
      },
      axisLine: {
        show: false,
      },
      axisTick: {
        show: false,
      },
      axisLabel: {
        color: '#64748b',
        fontSize: 12,
      },
      splitLine: {
        lineStyle: {
          color: '#f1f5f9',
          type: 'dashed',
        },
      },
    },
    series: [
      {
        name: 'QPS',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        showSymbol: false,
        lineStyle: {
          color: '#0c83ff',
          width: 2,
        },
        itemStyle: {
          color: '#0c83ff',
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(12, 131, 255, 0.25)' },
              { offset: 1, color: 'rgba(12, 131, 255, 0.02)' },
            ],
          },
        },
        data: hasData ? data.map((item) => item.qps) : [],
        markPoint: {
          symbol: 'pin',
          symbolSize: 50,
          label: {
            fontSize: 11,
            fontWeight: 'bold',
          },
          itemStyle: {
            color: '#ef4444',
          },
          data: hasData
            ? [
                {
                  type: 'max',
                  name: '峰值',
                },
              ]
            : [],
        },
      },
    ],
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100">
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      </div>
      <div className="p-6">
        {hasData ? (
          <ReactECharts
            option={option}
            style={{ height: '300px', width: '100%' }}
            opts={{ renderer: 'canvas' }}
          />
        ) : (
          <div className="h-[300px] flex flex-col items-center justify-center text-slate-400">
            <svg className="w-16 h-16 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
            </svg>
            <p className="text-sm">暂无 QPS 数据</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default QpsChart
