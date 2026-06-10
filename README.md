# Access Log Analyzer

一个纯前端的 Nginx 访问日志分析工具，所有数据处理均在浏览器本地完成，保障数据安全。

## 功能特性

- 📊 **实时分析** - 快速解析并可视化展示日志统计数据
- 🔒 **本地处理** - 100% 浏览器端处理，数据不上传，保护隐私
- 📈 **丰富图表** - QPS 趋势图、状态码分布、请求方法占比、Top IP、Top URL
- 📁 **多种输入** - 支持文件上传和文本粘贴两种输入方式
- 🤖 **自动识别** - 自动检测日志格式，支持手动选择
- 📱 **响应式设计** - 完美适配桌面端和移动端
- ⚡ **高性能** - 使用 requestAnimationFrame 分批解析，UI 不阻塞

## 支持的日志格式

### Nginx combined（组合格式）

```
ip - user [time] "request" status size "referer" "user-agent"
```

示例：
```
192.168.1.1 - - [10/Jun/2024:10:00:01 +0800] "GET /index.html HTTP/1.1" 200 2326 "http://www.example.com/" "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
```

### Nginx common（通用格式）

```
ip - user [time] "request" status size
```

示例：
```
192.168.1.1 - - [10/Jun/2024:10:00:01 +0800] "GET /index.html HTTP/1.1" 200 2326
```

## 快速开始

### 环境要求

- Node.js >= 18
- pnpm >= 8

### 安装依赖

```bash
pnpm install
```

### 开发模式

```bash
pnpm run dev
```

启动后访问 `http://localhost:5173` 即可使用。

### 构建生产版本

```bash
pnpm run build
```

构建产物将输出到 `dist` 目录。

### 预览生产构建

```bash
pnpm run preview
```

## 技术栈

- **框架**: React 18 + TypeScript
- **构建工具**: Vite
- **样式**: Tailwind CSS
- **图表**: ECharts + echarts-for-react
- **包管理**: pnpm

## 分析指标

- 总请求数
- 唯一 IP 数
- 平均 QPS
- 峰值 QPS
- 时间范围
- QPS 趋势图
- Top IP 排行
- 状态码分布（2xx/3xx/4xx/5xx）
- 请求方法占比
- Top URL 排行

## 使用说明

1. **选择输入方式**：文件上传或文本粘贴
2. **选择日志格式**：可使用自动识别功能
3. **开始解析**：点击"开始解析"按钮查看分析结果
4. **查看结果**：浏览各项统计数据和图表

## 性能优化

- 使用 `requestAnimationFrame` 进行分批解析，避免 UI 阻塞
- 动态调整批次大小，平衡解析速度与流畅度
- 进度条节流更新，减少重绘次数
- 支持解析部分格式不匹配的日志，跳过无效行继续处理

## License

MIT
