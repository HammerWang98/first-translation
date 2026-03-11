'use client'

import Link from 'next/link'
import { useAuth } from '@/components/AuthProvider'
import { ArrowRight, Languages, Shield, Zap } from 'lucide-react'

export default function Home() {
  const { user } = useAuth()

  return (
    <div className="text-center py-16">
      <h1 className="text-5xl font-bold mb-6 text-gray-800">
        智能中英文翻译
      </h1>
      <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
        简单、快速、准确的中英文互译工具。注册账号后可以保存翻译历史。
      </p>

      <div className="flex justify-center gap-4 mb-16">
        {user ? (
          <Link
            href="/translate"
            className="bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-semibold flex items-center gap-2 hover:bg-blue-700"
          >
            开始使用
            <ArrowRight size={20} />
          </Link>
        ) : (
          <>
            <Link
              href="/register"
              className="bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-semibold flex items-center gap-2 hover:bg-blue-700"
            >
              免费注册
              <ArrowRight size={20} />
            </Link>
            <Link
              href="/login"
              className="border-2 border-blue-600 text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-50"
            >
              登录
            </Link>
          </>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
        <div className="p-6 bg-white rounded-lg shadow">
          <Languages className="w-12 h-12 text-blue-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">精准翻译</h3>
          <p className="text-gray-600">支持中英文双向翻译，准确理解语境</p>
        </div>
        <div className="p-6 bg-white rounded-lg shadow">
          <Zap className="w-12 h-12 text-blue-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">快速响应</h3>
          <p className="text-gray-600">秒级翻译速度，无需等待</p>
        </div>
        <div className="p-6 bg-white rounded-lg shadow">
          <Shield className="w-12 h-12 text-blue-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">账号同步</h3>
          <p className="text-gray-600">注册登录后可保存翻译历史</p>
        </div>
      </div>
    </div>
  )
}
