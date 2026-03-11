'use client'

import Link from 'next/link'
import { useAuth } from './AuthProvider'
import { LogOut, User, Languages } from 'lucide-react'

export function Navigation() {
  const { user, profile, signOut, loading } = useAuth()

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="text-xl font-bold flex items-center gap-2">
          <Languages size={24} />
          翻译助手
        </Link>

        <div className="flex items-center gap-4">
          {loading ? (
            <span>加载中...</span>
          ) : user ? (
            <>
              <Link href="/translate" className="hover:text-blue-200">
                翻译
              </Link>
              <Link href="/profile" className="flex items-center gap-1 hover:text-blue-200">
                <User size={18} />
                {profile?.username || profile?.email}
              </Link>
              <button
                onClick={signOut}
                className="flex items-center gap-1 hover:text-blue-200"
              >
                <LogOut size={18} />
                退出
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-blue-200">
                登录
              </Link>
              <Link
                href="/register"
                className="bg-white text-blue-600 px-4 py-2 rounded hover:bg-blue-50"
              >
                注册
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
