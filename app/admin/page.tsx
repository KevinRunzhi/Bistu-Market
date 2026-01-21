'use client'

/**
 * T111-T118 [US5] Admin Dashboard page
 * Displays all items with seller info, status filter, remove button
 * Displays users section with table, delete user button
 * Includes loading/empty/error states
 */
import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { ItemStatus } from '@prisma/client'

// Status labels in Chinese
const STATUS_LABELS: Record<ItemStatus, string> = {
  ACTIVE: '在售',
  SOLD: '已售',
  REMOVED: '已下架',
  ADMIN_REMOVED: '管理员下架',
}

const STATUS_STYLES: Record<ItemStatus, string> = {
  ACTIVE: 'bg-green-100 text-green-800',
  SOLD: 'bg-gray-100 text-gray-800',
  REMOVED: 'bg-yellow-100 text-yellow-800',
  ADMIN_REMOVED: 'bg-red-100 text-red-800',
}

interface AdminItem {
  id: string
  title: string
  price: string
  category: string
  status: ItemStatus
  viewCount: number
  thumbnail: string | null
  imageCount: number
  createdAt: string
  seller: {
    id: string
    studentNo: string
    nickname: string | null
    role: string
    isDeleted: boolean
  }
}

interface AdminUser {
  id: string
  studentNo: string
  nickname: string | null
  role: string
  deletedAt: string | null
  createdAt: string
  itemCount: number
}

type Tab = 'items' | 'users'
type PageState = 'loading' | 'ready' | 'error'

export default function AdminDashboard() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<Tab>('items')
  const [pageState, setPageState] = useState<PageState>('loading')
  const [error, setError] = useState<string | null>(null)

  // Items state
  const [items, setItems] = useState<AdminItem[]>([])
  const [itemsMeta, setItemsMeta] = useState<any>(null)
  const [itemsPage, setItemsPage] = useState(1)
  const [itemsStatusFilter, setItemsStatusFilter] = useState<string>('')

  // Users state
  const [users, setUsers] = useState<AdminUser[]>([])
  const [usersMeta, setUsersMeta] = useState<any>(null)
  const [usersPage, setUsersPage] = useState(1)
  const [usersSearch, setUsersSearch] = useState('')

  // Modal state
  const [showRemoveModal, setShowRemoveModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<AdminItem | null>(null)
  const [removeReason, setRemoveReason] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [showDeleteUserModal, setShowDeleteUserModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null)
  const [deleteReason, setDeleteReason] = useState('')

  useEffect(() => {
    // Check if user is admin
    const checkAdmin = async () => {
      try {
        const response = await fetch('/api/auth/me')
        if (response.ok) {
          const data = await response.json()
          if (data.user?.role !== 'ADMIN') {
            router.push('/feed')
            return
          }
        } else {
          router.push('/login?returnUrl=/admin')
          return
        }
        setPageState('ready')
      } catch {
        router.push('/login?returnUrl=/admin')
      }
    }

    checkAdmin()
  }, [router])

  const fetchItems = useCallback(async () => {
    setError(null)
    try {
      const params = new URLSearchParams({
        page: itemsPage.toString(),
        pageSize: '20',
      })

      if (itemsStatusFilter) {
        params.append('status', itemsStatusFilter)
      }

      const response = await fetch(`/api/admin/items?${params.toString()}`)
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          router.push('/feed')
          return
        }
        throw new Error('获取商品列表失败')
      }

      const data = await response.json()
      setItems(data.items)
      setItemsMeta(data.meta)
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取商品列表失败')
    }
  }, [itemsPage, itemsStatusFilter, router])

  const fetchUsers = useCallback(async () => {
    setError(null)
    try {
      const params = new URLSearchParams({
        page: usersPage.toString(),
        pageSize: '20',
      })

      if (usersSearch) {
        params.append('search', usersSearch)
      }

      const response = await fetch(`/api/admin/users?${params.toString()}`)
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          router.push('/feed')
          return
        }
        throw new Error('获取用户列表失败')
      }

      const data = await response.json()
      setUsers(data.users)
      setUsersMeta(data.meta)
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取用户列表失败')
    }
  }, [usersPage, usersSearch, router])

  useEffect(() => {
    if (pageState === 'ready') {
      if (activeTab === 'items') {
        fetchItems()
      } else {
        fetchUsers()
      }
    }
  }, [pageState, activeTab, fetchItems, fetchUsers])

  const handleRemoveItem = async () => {
    if (!selectedItem || !removeReason.trim()) {
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch(`/api/admin/items/${selectedItem.id}/remove`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: removeReason }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || '删除失败')
      }

      setShowRemoveModal(false)
      setSelectedItem(null)
      setRemoveReason('')
      fetchItems()
    } catch (err) {
      alert(err instanceof Error ? err.message : '删除失败')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteUser = async () => {
    if (!selectedUser || !deleteReason.trim()) {
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: deleteReason }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || '删除失败')
      }

      setShowDeleteUserModal(false)
      setSelectedUser(null)
      setDeleteReason('')
      fetchUsers()
    } catch (err) {
      alert(err instanceof Error ? err.message : '删除失败')
    } finally {
      setIsSubmitting(false)
    }
  }

  const openRemoveModal = (item: AdminItem) => {
    setSelectedItem(item)
    setShowRemoveModal(true)
  }

  const openDeleteUserModal = (user: AdminUser) => {
    setSelectedUser(user)
    setShowDeleteUserModal(true)
  }

  if (pageState === 'loading') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6" />
          <div className="h-64 bg-gray-200 rounded" />
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">管理后台</h1>
        <p className="text-gray-500 mt-1">管理商品和用户内容</p>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center mb-6">
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => {
              setError(null)
              if (activeTab === 'items') {
                fetchItems()
              } else {
                fetchUsers()
              }
            }}
            className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            重试
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex gap-6">
          <button
            onClick={() => setActiveTab('items')}
            className={`py-3 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'items'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            商品管理
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`py-3 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'users'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            用户管理
          </button>
        </nav>
      </div>

      {/* Items Tab */}
      {activeTab === 'items' && (
        <div>
          {/* Filters */}
          <div className="flex gap-4 mb-6">
            <select
              value={itemsStatusFilter}
              onChange={(e) => {
                setItemsStatusFilter(e.target.value)
                setItemsPage(1)
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">全部状态</option>
              <option value="ACTIVE">在售</option>
              <option value="SOLD">已售</option>
              <option value="REMOVED">已下架</option>
              <option value="ADMIN_REMOVED">管理员下架</option>
            </select>
          </div>

          {/* Items Table */}
          {items.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl">
              <p className="text-gray-500">暂无商品</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">商品</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">价格</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">卖家</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">状态</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">浏览</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">发布时间</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {items.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            {item.thumbnail && (
                              <div className="relative w-12 h-12 flex-shrink-0">
                                <Image
                                  src={item.thumbnail}
                                  alt={item.title}
                                  fill
                                  sizes="48px"
                                  className="object-cover rounded"
                                />
                              </div>
                            )}
                            <div>
                              <p className="font-medium text-gray-900 line-clamp-1 max-w-xs">
                                {item.title}
                              </p>
                              <p className="text-xs text-gray-500">{item.imageCount} 张图片</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-900">¥{parseFloat(item.price).toFixed(2)}</td>
                        <td className="px-6 py-4">
                          <div>
                            <p className="text-sm text-gray-900">{item.seller.nickname || item.seller.studentNo}</p>
                            <p className="text-xs text-gray-500">{item.seller.studentNo}</p>
                            {item.seller.isDeleted && (
                              <span className="text-xs text-red-600">已删除</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-xs px-2 py-1 rounded ${STATUS_STYLES[item.status]}`}>
                            {STATUS_LABELS[item.status]}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-500">{item.viewCount}</td>
                        <td className="px-6 py-4 text-gray-500 text-sm">
                          {new Date(item.createdAt).toLocaleDateString('zh-CN')}
                        </td>
                        <td className="px-6 py-4">
                          {item.status === 'ACTIVE' || item.status === 'SOLD' ? (
                            <button
                              onClick={() => openRemoveModal(item)}
                              className="text-sm text-red-600 hover:text-red-800"
                            >
                              下架
                            </button>
                          ) : (
                            <span className="text-sm text-gray-400">已下架</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {itemsMeta && itemsMeta.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 px-6 py-4 border-t">
                  <button
                    onClick={() => setItemsPage((p) => Math.max(1, p - 1))}
                    disabled={!itemsMeta.hasPrevPage}
                    className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    上一页
                  </button>
                  <span className="text-sm text-gray-600">
                    第 {itemsPage} / {itemsMeta.totalPages} 页
                  </span>
                  <button
                    onClick={() => setItemsPage((p) => p + 1)}
                    disabled={!itemsMeta.hasNextPage}
                    className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    下一页
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div>
          {/* Search */}
          <div className="flex gap-4 mb-6">
            <input
              type="text"
              value={usersSearch}
              onChange={(e) => {
                setUsersSearch(e.target.value)
                setUsersPage(1)
              }}
              placeholder="搜索学号或昵称"
              className="flex-1 max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Users Table */}
          {users.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl">
              <p className="text-gray-500">暂无用户</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">学号</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">昵称</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">角色</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">商品数</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">注册时间</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">状态</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-gray-900">{user.studentNo}</td>
                        <td className="px-6 py-4 text-gray-900">{user.nickname || '-'}</td>
                        <td className="px-6 py-4">
                          <span className={`text-xs px-2 py-1 rounded ${
                            user.role === 'ADMIN'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {user.role === 'ADMIN' ? '管理员' : '普通用户'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-500">{user.itemCount}</td>
                        <td className="px-6 py-4 text-gray-500 text-sm">
                          {new Date(user.createdAt).toLocaleDateString('zh-CN')}
                        </td>
                        <td className="px-6 py-4">
                          {user.deletedAt ? (
                            <span className="text-xs text-red-600">已删除</span>
                          ) : (
                            <span className="text-xs text-green-600">正常</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {user.role !== 'ADMIN' && !user.deletedAt ? (
                            <button
                              onClick={() => openDeleteUserModal(user)}
                              className="text-sm text-red-600 hover:text-red-800"
                            >
                              删除
                            </button>
                          ) : (
                            <span className="text-sm text-gray-400">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {usersMeta && usersMeta.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 px-6 py-4 border-t">
                  <button
                    onClick={() => setUsersPage((p) => Math.max(1, p - 1))}
                    disabled={!usersMeta.hasPrevPage}
                    className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    上一页
                  </button>
                  <span className="text-sm text-gray-600">
                    第 {usersPage} / {usersMeta.totalPages} 页
                  </span>
                  <button
                    onClick={() => setUsersPage((p) => p + 1)}
                    disabled={!usersMeta.hasNextPage}
                    className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    下一页
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Remove Item Modal */}
      {showRemoveModal && selectedItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">下架商品</h2>
            <p className="text-gray-600 mb-4">
              确定要下架商品 "{selectedItem.title}" 吗？
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                下架原因
              </label>
              <textarea
                value={removeReason}
                onChange={(e) => setRemoveReason(e.target.value)}
                placeholder="请输入下架原因"
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-4">
              <button
                onClick={handleRemoveItem}
                disabled={isSubmitting || !removeReason.trim()}
                className="flex-1 py-2 px-4 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isSubmitting ? '处理中...' : '确认下架'}
              </button>
              <button
                onClick={() => {
                  setShowRemoveModal(false)
                  setSelectedItem(null)
                  setRemoveReason('')
                }}
                disabled={isSubmitting}
                className="py-2 px-4 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete User Modal */}
      {showDeleteUserModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">删除用户</h2>
            <p className="text-gray-600 mb-4">
              确定要删除用户 "{selectedUser.nickname || selectedUser.studentNo}" 吗？
            </p>
            <p className="text-sm text-red-600 mb-4">
              删除后该用户的所有商品将被下架，用户将无法登录。
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                删除原因
              </label>
              <textarea
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                placeholder="请输入删除原因"
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-4">
              <button
                onClick={handleDeleteUser}
                disabled={isSubmitting || !deleteReason.trim()}
                className="flex-1 py-2 px-4 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isSubmitting ? '处理中...' : '确认删除'}
              </button>
              <button
                onClick={() => {
                  setShowDeleteUserModal(false)
                  setSelectedUser(null)
                  setDeleteReason('')
                }}
                disabled={isSubmitting}
                className="py-2 px-4 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
