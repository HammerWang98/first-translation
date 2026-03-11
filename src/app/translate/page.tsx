'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/components/AuthProvider'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { ArrowRightLeft, Copy, Check, Loader2, History, Trash2, RefreshCw } from 'lucide-react'

interface TranslationRecord {
  id: number
  source_text: string
  translated_text: string
  source_lang: string
  target_lang: string
  created_at: string
}

function TranslateContent() {
  const { getToken } = useAuth()
  const [sourceText, setSourceText] = useState('')
  const [translatedText, setTranslatedText] = useState('')
  const [sourceLang, setSourceLang] = useState('zh')
  const [targetLang, setTargetLang] = useState('en')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [history, setHistory] = useState<TranslationRecord[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [showHistory, setShowHistory] = useState(false)

  // 加载历史记录
  async function loadHistory() {
    const token = await getToken()
    if (!token) return

    setHistoryLoading(true)
    try {
      const response = await fetch('/api/history', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (response.ok) {
        const data = await response.json()
        setHistory(data)
      }
    } catch (error) {
      console.error('Load history error:', error)
    } finally {
      setHistoryLoading(false)
    }
  }

  // 删除历史记录
  async function deleteHistory(id: number) {
    const token = await getToken()
    if (!token) return

    try {
      const response = await fetch(`/api/history?id=${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (response.ok) {
        setHistory(history.filter(item => item.id !== id))
      }
    } catch (error) {
      console.error('Delete history error:', error)
    }
  }

  // 使用历史记录填充翻译框
  function useHistoryItem(item: TranslationRecord) {
    setSourceText(item.source_text)
    setTranslatedText(item.translated_text)
    setSourceLang(item.source_lang)
    setTargetLang(item.target_lang)
  }

  useEffect(() => {
    if (showHistory) {
      loadHistory()
    }
  }, [showHistory])

  async function handleTranslate() {
    if (!sourceText.trim()) return

    setLoading(true)
    const token = await getToken()

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      }
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }

      const response = await fetch('/api/translate', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          text: sourceText,
          sourceLang,
          targetLang,
        }),
      })

      const data = await response.json()

      if (data.translation) {
        setTranslatedText(data.translation)
        // 刷新历史记录
        if (showHistory) {
          loadHistory()
        }
      } else {
        setTranslatedText('翻译失败，请重试')
      }
    } catch (error) {
      setTranslatedText('翻译出错，请检查网络连接')
    } finally {
      setLoading(false)
    }
  }

  function swapLanguages() {
    setSourceLang(targetLang)
    setTargetLang(sourceLang)
    setSourceText(translatedText)
    setTranslatedText(sourceText)
  }

  function copyToClipboard() {
    navigator.clipboard.writeText(translatedText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex gap-6">
      {/* 主翻译区域 */}
      <div className="flex-1">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">翻译工具</h1>
            <button
              onClick={() => setShowHistory(!showHistory)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                showHistory ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              <History size={20} />
              历史记录
            </button>
          </div>

          {/* 语言选择 */}
          <div className="flex items-center justify-center gap-4 mb-6">
            <select
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="zh">中文</option>
              <option value="en">英文</option>
            </select>

            <button
              onClick={swapLanguages}
              className="p-2 hover:bg-gray-100 rounded-full"
              title="交换语言"
            >
              <ArrowRightLeft size={20} />
            </button>

            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="en">英文</option>
              <option value="zh">中文</option>
            </select>
          </div>

          {/* 翻译区域 */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* 输入区域 */}
            <div className="relative">
              <textarea
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                placeholder="请输入要翻译的文本..."
                className="w-full h-64 p-4 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="absolute bottom-2 right-2 text-sm text-gray-400">
                {sourceText.length} 字符
              </div>
            </div>

            {/* 输出区域 */}
            <div className="relative">
              <textarea
                value={translatedText}
                readOnly
                placeholder="翻译结果..."
                className="w-full h-64 p-4 border rounded-lg resize-none bg-gray-50"
              />
              {translatedText && (
                <button
                  onClick={copyToClipboard}
                  className="absolute bottom-2 right-2 p-2 hover:bg-gray-200 rounded"
                  title="复制"
                >
                  {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
                </button>
              )}
            </div>
          </div>

          {/* 翻译按钮 */}
          <div className="mt-6 text-center">
            <button
              onClick={handleTranslate}
              disabled={loading || !sourceText.trim()}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2 mx-auto"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  翻译中...
                </>
              ) : (
                '翻译'
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 历史记录侧边栏 */}
      {showHistory && (
        <div className="w-80 bg-white rounded-lg shadow-lg p-4 max-h-[calc(100vh-8rem)] overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">翻译历史</h2>
            <button
              onClick={loadHistory}
              disabled={historyLoading}
              className="p-1 hover:bg-gray-100 rounded"
              title="刷新"
            >
              <RefreshCw size={16} className={historyLoading ? 'animate-spin' : ''} />
            </button>
          </div>

          {history.length === 0 ? (
            <p className="text-gray-500 text-center py-8">暂无翻译记录</p>
          ) : (
            <div className="space-y-3">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer group"
                  onClick={() => useHistoryItem(item)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs text-blue-600 font-medium">
                      {item.source_lang === 'zh' ? '中' : '英'} → {item.target_lang === 'zh' ? '中' : '英'}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteHistory(item.id)
                      }}
                      className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                      title="删除"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <p className="text-sm text-gray-800 line-clamp-2 mb-1">{item.source_text}</p>
                  <p className="text-sm text-gray-600 line-clamp-2">{item.translated_text}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(item.created_at).toLocaleString('zh-CN')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function TranslatePage() {
  return (
    <ProtectedRoute>
      <TranslateContent />
    </ProtectedRoute>
  )
}
