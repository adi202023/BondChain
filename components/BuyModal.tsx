"use client"

import { useState, useEffect } from "react"
import { X } from "lucide-react"
import { BondToken } from "@/lib/mockData"
import { getUserBalance } from "@/lib/mockData"
import { buyBondTokens } from "@/lib/bondEngine"
import { useLanguage } from "@/lib/languageContext"

interface BuyModalProps {
  bond: BondToken
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function BuyModal({ bond, isOpen, onClose, onSuccess }: BuyModalProps) {
  const { t } = useLanguage()
  const [quantity, setQuantity] = useState(1)
  const [balance, setBalance] = useState(0)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setBalance(getUserBalance())
      setQuantity(1)
      setError("")
    }
  }, [isOpen])

  const totalCost = quantity * bond.tokenPrice
  const maxQuantity = Math.min(
    Math.floor(balance / bond.tokenPrice),
    bond.totalTokens
  )

  const handleBuy = async () => {
    setError("")
    setLoading(true)

    try {
      const result = buyBondTokens(bond.id, quantity)
      
      if (result.success) {
        onSuccess()
        onClose()
      } else {
        setError(result.message)
      }
    } catch (err) {
      setError(t("buyModal.error"))
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">{t("buyModal.buy")} {bond.name}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 mb-6">
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex justify-between mb-2">
              <span className="text-gray-600">{t("buyModal.tokenPrice")}</span>
              <span className="font-semibold">₹{bond.tokenPrice.toLocaleString()}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-gray-600">{t("bonds.couponRate")}</span>
              <span className="font-semibold">{bond.couponRate}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">{t("buyModal.availableBalance")}</span>
              <span className="font-semibold">₹{balance.toLocaleString()} USDC</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t("buyModal.quantity")}
            </label>
            <input
              type="number"
              min="1"
              max={maxQuantity}
              value={quantity}
              onChange={(e) => {
                const val = parseInt(e.target.value) || 1
                setQuantity(Math.max(1, Math.min(val, maxQuantity)))
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              {t("buyModal.max")}: {maxQuantity} {t("buyModal.tokens")}
            </p>
          </div>

          <div className="bg-blue-50 rounded-xl p-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-medium">{t("buyModal.totalCost")}</span>
              <span className="text-2xl font-bold text-blue-600">
                ₹{totalCost.toLocaleString()}
              </span>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 border border-gray-300 rounded-xl font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            {t("common.cancel")}
          </button>
          <button
            onClick={handleBuy}
            disabled={loading || quantity < 1 || totalCost > balance}
            className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? t("buyModal.processing") : t("buyModal.confirmPurchase")}
          </button>
        </div>
      </div>
    </div>
  )
}

