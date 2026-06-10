import { ChangeEvent } from 'react'

interface TextPasteProps {
  onTextChange: (text: string) => void
  text: string
}

const SAMPLE_LOGS = `192.168.1.1 - - [10/Jun/2024:10:00:01 +0800] "GET /index.html HTTP/1.1" 200 2326 "http://www.example.com/" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
192.168.1.2 - - [10/Jun/2024:10:00:02 +0800] "GET /api/users HTTP/1.1" 200 1024 "-" "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"
192.168.1.3 - - [10/Jun/2024:10:00:03 +0800] "POST /api/login HTTP/1.1" 200 256 "-" "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)"
192.168.1.1 - - [10/Jun/2024:10:00:04 +0800] "GET /static/css/main.css HTTP/1.1" 200 5432 "http://www.example.com/" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
192.168.1.4 - - [10/Jun/2024:10:00:05 +0800] "GET /api/products?id=123 HTTP/1.1" 404 0 "-" "curl/7.68.0"
192.168.1.2 - - [10/Jun/2024:10:00:06 +0800] "GET /about.html HTTP/1.1" 200 1876 "http://www.example.com/" "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"
192.168.1.5 - - [10/Jun/2024:10:00:07 +0800] "POST /api/orders HTTP/1.1" 500 128 "-" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
192.168.1.1 - - [10/Jun/2024:10:00:08 +0800] "GET /static/js/app.js HTTP/1.1" 200 8765 "http://www.example.com/" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
192.168.1.3 - - [10/Jun/2024:10:00:09 +0800] "GET /api/users HTTP/1.1" 304 0 "-" "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)"
192.168.1.6 - - [10/Jun/2024:10:00:10 +0800] "GET /favicon.ico HTTP/1.1" 200 1150 "-" "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36"`

function TextPaste({ onTextChange, text }: TextPasteProps) {
  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    onTextChange(e.target.value)
  }

  const handleLoadSample = () => {
    onTextChange(SAMPLE_LOGS)
  }

  const lineCount = text ? text.split('\n').length : 0
  const charCount = text ? text.length : 0

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="text-xs text-slate-500">
          支持 Nginx combined 和 common 格式
        </span>
        <button
          type="button"
          onClick={handleLoadSample}
          className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1 self-start sm:self-auto"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          加载示例数据
        </button>
      </div>
      <div className="relative">
        <textarea
          value={text}
          onChange={handleChange}
          placeholder={`请粘贴或输入 Nginx 访问日志内容...\n\n示例格式 (combined):\n192.168.1.1 - - [10/Oct/2000:13:55:36 -0700] "GET /index.html HTTP/1.0" 200 2326 "http://www.example.com/" "Mozilla/5.0"`}
          className={`
            w-full h-56 sm:h-64 p-3 sm:p-4 rounded-lg border border-slate-300
            font-mono text-xs sm:text-sm text-slate-800
            focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
            resize-y min-h-[140px]
            placeholder:text-slate-400
            transition-all duration-200
          `}
        />
        {text && (
          <div className="absolute bottom-2 right-2 text-xs text-slate-400 bg-white/90 px-2 py-1 rounded">
            {lineCount} 行 · {charCount.toLocaleString()} 字符
          </div>
        )}
      </div>
    </div>
  )
}

export default TextPaste
