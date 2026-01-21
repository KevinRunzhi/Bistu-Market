'use client'

import { useState } from 'react'
import { Modal } from './ui/modal'

interface ContactModalProps {
  isOpen: boolean
  onClose: () => void
  contactPhone?: string | null
  contactWechat?: string | null
  sellerNickname?: string | null
}

export function ContactModal({
  isOpen,
  onClose,
  contactPhone,
  contactWechat,
  sellerNickname,
}: ContactModalProps) {
  const [revealed, setRevealed] = useState(false)

  const handleReveal = () => {
    setRevealed(true)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm" aria-labelledby="contact-modal-title">
      <div className="text-center">
        <div className="mb-4">
          <svg
            className="w-12 h-12 mx-auto text-blue-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        </div>

        {!revealed ? (
          <>
            <h3 id="contact-modal-title" className="text-lg font-semibold text-gray-900 mb-2">
              查看卖家联系方式
            </h3>
            <p className="text-gray-600 mb-4">
              点击下方按钮查看卖家的联系方式
            </p>
            <button
              onClick={handleReveal}
              aria-label="显示卖家的手机号和微信号"
              className="w-full py-2.5 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              显示联系方式
            </button>
          </>
        ) : (
          <>
            <h3 id="contact-modal-title" className="text-lg font-semibold text-gray-900 mb-4">
              {sellerNickname || '卖家'} 的联系方式
            </h3>

            <div className="space-y-3 mb-6" role="region" aria-label="联系方式列表">
              {contactPhone && (
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">手机</span>
                  <span className="text-sm text-gray-900 font-mono">{contactPhone}</span>
                </div>
              )}
              {contactWechat && (
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">微信</span>
                  <span className="text-sm text-gray-900 font-mono">{contactWechat}</span>
                </div>
              )}
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800 mb-4" role="alert">
              <p className="font-medium mb-1">安全提示</p>
              <p className="text-xs">
                • 请在校园内公共场所进行线下交易
                <br />• 请仔细检查商品质量和真伪
                <br />• 平台不对交易纠纷负责
              </p>
            </div>

            <button
              onClick={() => {
                // Copy to clipboard
                const text = [contactPhone, contactWechat].filter(Boolean).join('\n')
                navigator.clipboard.writeText(text)
                alert('联系方式已复制到剪贴板')
              }}
              aria-label="复制联系方式到剪贴板"
              className="w-full py-2 px-4 bg-gray-100 text-gray-900 rounded-lg hover:bg-gray-200 font-medium"
            >
              复制联系方式
            </button>
          </>
        )}
      </div>
    </Modal>
  )
}
