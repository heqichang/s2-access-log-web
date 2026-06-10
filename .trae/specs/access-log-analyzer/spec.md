# Access Log Analyzer - 产品需求文档

## Overview
- **Summary**: 一款浏览器端的 Nginx/Apache 访问日志分析 Web 工具，支持日志文件上传或文本粘贴，实时解析并展示 QPS、TopN IP、状态码分布等关键指标。
- **Purpose**: 为开发者和运维人员提供快速、轻量的访问日志可视化分析工具，无需安装软件、无需上传数据到服务器，保护数据隐私的同时快速获得日志洞察。
- **Target Users**: Web 开发者、运维工程师、系统管理员、技术支持人员

## Goals
- 支持常见 Nginx/Apache 访问日志格式的自动识别与解析
- 提供核心指标统计：总请求数、QPS、TopN IP、状态码分布
- 提供直观的图表可视化展示
- 纯前端运行，保护用户数据隐私
- 支持大文件高效解析

## Non-Goals (Out of Scope)
- 不提供后端服务和数据持久化
- 不支持实时日志流监控（tail -f 模式）
- 不支持复杂的日志过滤查询 DSL
- 不支持多日志文件合并分析
- 不提供用户账号系统

## Background & Context
- 现有日志分析工具要么需要安装（如 GoAccess），要么需要上传数据到云端（如 ELK），使用门槛较高
- 纯浏览器端的日志分析工具可以满足快速、轻量、隐私安全的分析需求
- 现代浏览器的性能足以处理 MB 级别的日志文件解析

## Functional Requirements
- **FR-1**: 支持日志输入的两种方式：文件上传和文本粘贴
- **FR-2**: 自动识别 Nginx/Apache 常见日志格式（combined, common 等）
- **FR-3**: 支持手动指定日志格式（可配置正则表达式）
- **FR-4**: 统计并展示总请求数
- **FR-5**: 统计并展示 QPS（每秒请求数）趋势
- **FR-6**: 统计并展示 TopN IP 访问排行（可配置 N，默认 10）
- **FR-7**: 统计并展示状态码分布（2xx/3xx/4xx/5xx 分类及各状态码详情）
- **FR-8**: 统计并展示请求方法分布（GET/POST/PUT/DELETE 等）
- **FR-9**: 统计并展示热门 URL 路径 TopN
- **FR-10**: 统计并展示数据时间范围
- **FR-11**: 提供图表可视化（折线图、柱状图、饼图）
- **FR-12**: 支持解析进度展示
- **FR-13**: 支持清空数据重新上传

## Non-Functional Requirements
- **NFR-1**: 性能：100MB 日志文件解析时间不超过 10 秒（现代浏览器）
- **NFR-2**: 性能：UI 响应流畅，无明显卡顿
- **NFR-3**: 兼容性：支持 Chrome、Firefox、Edge 最新版本
- **NFR-4**: 可用性：界面清晰，操作简单，新手可快速上手
- **NFR-5**: 隐私：所有数据处理均在浏览器本地完成，不上传任何数据
- **NFR-6**: 可访问性：支持基础的键盘操作和语义化标签

## Constraints
- **Technical**: 
  - 纯前端实现，无后端服务
  - 使用 React + TypeScript + Vite 技术栈
  - 使用 TailwindCSS 进行样式设计
  - 使用 ECharts 进行图表可视化
- **Business**: 
  - 单页面应用
  - 开源免费使用
- **Dependencies**:
  - React 18+
  - ECharts 5+
  - TailwindCSS 3+

## Assumptions
- 用户了解基本的访问日志概念
- 日志文件格式为标准 Nginx/Apache 格式
- 用户使用现代浏览器访问
- 单文件分析即可满足大多数快速分析场景

## Acceptance Criteria

### AC-1: 日志文件上传
- **Given**: 用户在首页
- **When**: 用户点击上传按钮选择一个日志文件，或将文件拖拽到上传区域
- **Then**: 系统开始解析文件，显示解析进度
- **Verification**: `programmatic`

### AC-2: 日志文本粘贴
- **Given**: 用户在首页
- **When**: 用户在文本框中粘贴日志内容并点击解析
- **Then**: 系统开始解析文本内容，显示解析进度
- **Verification**: `programmatic`

### AC-3: 自动识别日志格式
- **Given**: 用户上传/粘贴了 Nginx combined 格式的日志
- **When**: 系统解析完成
- **Then**: 系统正确识别并解析出 IP、时间、方法、路径、状态码、大小等字段
- **Verification**: `programmatic`

### AC-4: 总请求数统计
- **Given**: 日志解析完成
- **When**: 用户查看总请求数指标
- **Then**: 显示的总请求数与日志实际行数一致
- **Verification**: `programmatic`

### AC-5: QPS 趋势展示
- **Given**: 日志解析完成
- **When**: 用户查看 QPS 图表
- **Then**: 折线图正确展示每秒请求数随时间的变化趋势
- **Verification**: `programmatic`

### AC-6: TopN IP 排行
- **Given**: 日志解析完成
- **When**: 用户查看 Top IP 排行
- **Then**: 按访问次数降序展示前 10 个 IP 及其请求数量和占比
- **Verification**: `programmatic`

### AC-7: 状态码分布
- **Given**: 日志解析完成
- **When**: 用户查看状态码分布
- **Then**: 饼图/柱状图展示 2xx、3xx、4xx、5xx 的分布情况，并列出各具体状态码的数量
- **Verification**: `programmatic`

### AC-8: 请求方法分布
- **Given**: 日志解析完成
- **When**: 用户查看请求方法分布
- **Then**: 展示 GET、POST、PUT、DELETE 等方法的数量和占比
- **Verification**: `programmatic`

### AC-9: 热门 URL TopN
- **Given**: 日志解析完成
- **When**: 用户查看热门 URL
- **Then**: 按访问次数降序展示前 10 个 URL 路径及其请求数量
- **Verification**: `programmatic`

### AC-10: 时间范围展示
- **Given**: 日志解析完成
- **When**: 用户查看时间范围
- **Then**: 正确显示日志的起始时间和结束时间
- **Verification**: `programmatic`

### AC-11: 解析进度展示
- **Given**: 正在解析大文件
- **When**: 用户查看进度
- **Then**: 显示当前解析进度百分比和已处理行数
- **Verification**: `human-judgment`

### AC-12: 清空重新上传
- **Given**: 已解析完成一份日志
- **When**: 用户点击清空按钮
- **Then**: 所有统计数据被清空，回到初始上传界面
- **Verification**: `programmatic`

### AC-13: 数据隐私安全
- **Given**: 用户上传任何日志文件
- **When**: 解析过程中及完成后
- **Then**: 浏览器不向任何外部服务器发送日志数据
- **Verification**: `programmatic`

### AC-14: 界面美观易用
- **Given**: 用户首次使用该工具
- **When**: 用户浏览整个页面和功能
- **Then**: 界面设计现代美观，操作流程直观易懂
- **Verification**: `human-judgment`

## Open Questions
- [ ] 是否需要支持自定义日志格式的保存/预设？
- [ ] 是否需要支持日志导出（CSV/JSON）？
- [ ] TopN 的默认值设置为多少合适？（默认 10）
- [ ] 是否需要支持按时间范围筛选？
- [ ] 是否需要支持 IP 地理位置解析？（需要调用第三方 API，涉及隐私和依赖）
