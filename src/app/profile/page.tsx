'use client'

import { useState } from 'react'
import { useAuth } from '@/components/AuthProvider'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { Mail, Calendar, Save, Loader2, UserCircle } from 'lucide-react'

function ProfileContent() {
  const { user, profile, updateProfile } = useAuth()
  const [username, setUsername] = useState(profile?.username || '')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const { error } = await updateProfile({ username })

    if (error) {
      setMessage('更新失败: ' + error)
    } else {
      setMessage('个人信息更新成功！')
    }

    setLoading(false)
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">个人资料</h1>

      <div className="bg-white rounded-lg shadow p-6">
        {message && (
          <div className={`p-3 rounded mb-4 ${
            message.includes('失败') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'
          }`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 邮箱（只读） */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              邮箱
            </label>
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
              <Mail size={18} className="text-gray-400" />
              <span className="text-gray-600">{profile?.email || user?.email}</span>
            </div>
          </div>

          {/* 用户名 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              用户名
            </label>
            <div className="relative">
              <UserCircle className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="设置你的显示名称"
              />
            </div>
          </div>

          {/* 注册时间 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              注册时间
            </label>
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
              <Calendar size={18} className="text-gray-400" />
              <span className="text-gray-600">
                {profile?.created_at
                  ? new Date(profile.created_at).toLocaleString('zh-CN')
                  : user?.created_at
                    ? new Date(user.created_at).toLocaleString('zh-CN')
                    : '-'}
              </span>
            </div>
          </div>

          {/* 用户ID */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              用户ID
            </label>
            <div className="p-3 bg-gray-50 rounded-lg overflow-x-auto">
              <span className="text-gray-500 text-sm font-mono">{user?.id}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                保存中...
              </>
            ) : (
              <>
                <Save size={20} />
                保存修改
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  )
}
