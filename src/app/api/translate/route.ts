import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// 简单的翻译 API，使用 MyMemory API（免费，有限额）
export async function POST(request: Request) {
  try {
    const { text, sourceLang, targetLang } = await request.json()

    if (!text || !text.trim()) {
      return NextResponse.json({ error: '文本不能为空' }, { status: 400 })
    }

    // 构建 API URL
    const langPair = `${sourceLang === 'zh' ? 'zh-CN' : 'en'}|${targetLang === 'zh' ? 'zh-CN' : 'en'}`
    const encodedText = encodeURIComponent(text)
    const url = `https://api.mymemory.translated.net/get?q=${encodedText}&langpair=${langPair}`

    const response = await fetch(url)
    const data = await response.json()

    if (data.responseData && data.responseData.translatedText) {
      const translation = data.responseData.translatedText

      // 尝试保存翻译历史（如果有有效的 session）
      try {
        const authHeader = request.headers.get('authorization')
        if (authHeader && authHeader.startsWith('Bearer ')) {
          const token = authHeader.split(' ')[1]
          const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
              global: {
                headers: {
                  Authorization: `Bearer ${token}`
                }
              }
            }
          )

          const { data: { user } } = await supabase.auth.getUser()

          if (user) {
            await supabase.from('translation_history').insert([
              {
                user_id: user.id,
                source_text: text,
                translated_text: translation,
                source_lang: sourceLang,
                target_lang: targetLang,
              }
            ])
          }
        }
      } catch (saveError) {
        // 保存失败不影响翻译结果
        console.error('Save history error:', saveError)
      }

      return NextResponse.json({
        translation: translation,
        source: text,
        sourceLang,
        targetLang,
      })
    } else {
      return NextResponse.json(
        { error: '翻译失败', translation: '翻译服务暂时不可用' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('Translation error:', error)
    return NextResponse.json(
      { error: '翻译出错', translation: '请检查网络连接' },
      { status: 500 }
    )
  }
}
