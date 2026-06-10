import { useState, useCallback } from 'react'
import type { LogFormat } from '../../types/log'
import FileUpload from './FileUpload'
import TextPaste from './TextPaste'

type InputMode = 'file' | 'text'

interface LogInputProps {
  onParse: (content: string, format: LogFormat) => void
  isParsing?: boolean
}

function LogInput({ onParse, isParsing = false }: LogInputProps) {
  const [inputMode, setInputMode] = useState<InputMode>('file')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [text, setText] = useState('')
  const [format, setFormat] = useState<LogFormat>('auto')
  const [showHelp, setShowHelp] = useState(false)
  const [fileError, setFileError] = useState<string | null>(null)

  const readFileContent = useCallback((file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        resolve(reader.result as string)
      }
      reader.onerror = () => {
        reject(reader.error)
      }
      reader.readAsText(file)
    })
  }, [])

  const handleParse = useCallback(async () => {
    if (isParsing) return

    if (inputMode === 'file') {
      if (!selectedFile) {
        setFileError('请选择一个日志文件')
        return
      }
      if (selectedFile.size === 0) {
        setFileError('文件为空，请选择有效的日志文件')
        return
      }
      setFileError(null)
      try {
        const content = await readFileContent(selectedFile)
        if (!content.trim()) {
          setFileError('文件内容为空，请选择有效的日志文件')
          return
        }
        onParse(content, format)
      } catch (error) {
        setFileError('文件读取失败，请重试')
        console.error('文件读取失败:', error)
      }
    } else {
      if (!text.trim()) return
      onParse(text, format)
    }
  }, [inputMode, selectedFile, text, format, isParsing, onParse, readFileContent])

  const canParse = inputMode === 'file' ? !!selectedFile : !!text.trim()

  const formatOptions: { value: LogFormat; label: string; description: string }[] = [
    { value: 'auto', label: '自动识别', description: '自动检测日志格式' },
    { value: 'combined', label: 'Nginx combined', description: '标准组合格式' },
    { value: 'common', label: 'Nginx common', description: '通用日志格式' },
  ]

  const handleFileSelect = (file: File) => {
    setSelectedFile(file)
    setFileError(null)
  }

  const handleTextChange = (value: string) => {
    setText(value)
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-slate-100">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">输入日志数据</h2>
            <p className="text-sm text-slate-500 mt-1">上传日志文件或直接粘贴日志内容进行分析</p>
          </div>
          <button
            type="button"
            onClick={() => setShowHelp(!showHelp)}
            className="flex-shrink-0 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label={showHelp ? '隐藏帮助' : '显示帮助'}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        </div>
      </div>

      {showHelp && (
        <div className="px-4 sm:px-6 py-4 bg-slate-50 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">使用说明</h3>
          <div className="space-y-2 text-sm text-slate-600">
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 w-5 h-5 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs font-medium">1</span>
              <span>选择输入方式：文件上传或文本粘贴</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 w-5 h-5 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs font-medium">2</span>
              <span>选择日志格式，或使用自动识别功能</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 w-5 h-5 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs font-medium">3</span>
              <span>点击"开始解析"按钮查看分析结果</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200">
            <h4 className="text-xs font-semibold text-slate-700 mb-2">支持的日志格式</h4>
            <div className="space-y-2 text-xs text-slate-600 font-mono bg-white p-3 rounded border border-slate-200 overflow-x-auto">
              <div>
                <p className="font-semibold text-slate-700 mb-1">Nginx combined:</p>
                <p className="truncate">ip - user [time] "request" status size "referer" "user-agent"</p>
              </div>
              <div>
                <p className="font-semibold text-slate-700 mb-1">Nginx common:</p>
                <p className="truncate">ip - user [time] "request" status size</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          <span className="text-sm font-medium text-slate-700 whitespace-nowrap">输入方式</span>
          <div className="flex bg-slate-100 rounded-lg p-1 flex-1">
            <button
              onClick={() => setInputMode('file')}
              className={`
                flex-1 px-3 sm:px-4 py-2 text-sm font-medium rounded-md transition-all duration-200
                ${inputMode === 'file'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
                }
              `}
            >
              <span className="flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <span className="hidden sm:inline">文件上传</span>
                <span className="sm:hidden">文件</span>
              </span>
            </button>
            <button
              onClick={() => setInputMode('text')}
              className={`
                flex-1 px-3 sm:px-4 py-2 text-sm font-medium rounded-md transition-all duration-200
                ${inputMode === 'text'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
                }
              `}
            >
              <span className="flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="hidden sm:inline">文本粘贴</span>
                <span className="sm:hidden">文本</span>
              </span>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            日志格式
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
            {formatOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setFormat(option.value)}
                className={`
                  p-2.5 sm:p-3 rounded-lg border-2 text-left transition-all duration-200
                  ${format === option.value
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                  }
                `}
              >
                <div className={`text-sm font-medium ${format === option.value ? 'text-primary-700' : 'text-slate-900'}`}>
                  {option.label}
                </div>
                <div className="text-xs text-slate-500 mt-0.5 hidden sm:block">
                  {option.description}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5 sm:pt-6">
          {inputMode === 'file' ? (
            <div>
              <FileUpload
                onFileSelect={handleFileSelect}
                selectedFile={selectedFile}
              />
              {fileError && (
                <div className="mt-3 text-sm text-red-600 flex items-center gap-2">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {fileError}
                </div>
              )}
            </div>
          ) : (
            <TextPaste
              onTextChange={handleTextChange}
              text={text}
            />
          )}
        </div>

        <div className="flex justify-end pt-1 sm:pt-2">
          <button
            onClick={handleParse}
            disabled={!canParse || isParsing}
            className={`
              w-full sm:w-auto px-5 sm:px-6 py-2.5 rounded-lg font-medium text-sm
              transition-all duration-200
              flex items-center justify-center gap-2
              ${canParse && !isParsing
                ? 'bg-primary-600 text-white hover:bg-primary-700 active:bg-primary-800 shadow-sm'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }
            `}
          >
            {isParsing ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                解析中...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                开始解析
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default LogInput
