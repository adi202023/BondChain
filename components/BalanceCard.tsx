"use client"

import { Wallet } from "lucide-react"

interface BalanceCardProps {
  balance: number
  label?: string
}

export function BalanceCard({ balance, label = "Balance" }: BalanceCardProps) {
  return (
    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl shadow-sm border border-blue-200 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{label}</p>
          <p className="text-3xl font-bold text-gray-900">
            ₹{balance.toLocaleString()}
          </p>
          <p className="text-xs text-gray-500 mt-1">USDC Stablecoin</p>
        </div>
        <div className="bg-blue-600 rounded-full p-4">
          <Wallet className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  )
}

