"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { getUserBalance, getUserPositions, mockBonds, getTransactionHistory } from "@/lib/mockData"
import { calculateTotalYield, calculateCouponPayout, simulateCouponPayout, canClaimCoupon } from "@/lib/bondEngine"
import { generateYieldHistory, calculatePortfolioValue, calculateTotalInvested, generatePortfolioAllocation } from "@/lib/tokenSimulator"
import { BalanceCard } from "@/components/BalanceCard"
import { YieldChart } from "@/components/YieldChart"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"
import { ArrowRight, TrendingUp, TrendingDown, History, DollarSign, CheckCircle2, XCircle } from "lucide-react"
import type { BondToken } from "@/lib/mockData"

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

export default function DashboardPage() {
  const [balance, setBalance] = useState(0)
  const [positions, setPositions] = useState<any[]>([])
  const [totalInvested, setTotalInvested] = useState(0)
  const [portfolioValue, setPortfolioValue] = useState(0)
  const [totalYield, setTotalYield] = useState(0)
  const [portfolioAllocation, setPortfolioAllocation] = useState<any[]>([])
  const [yieldData, setYieldData] = useState<any[]>([])
  const [transactions, setTransactions] = useState<any[]>([])
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    loadDashboardData()
  }, [refreshKey])

  const loadDashboardData = () => {
    const userBalance = getUserBalance()
    const userPositions = getUserPositions()

    setBalance(userBalance)
    setTransactions(getTransactionHistory())

    const positionsWithBonds = userPositions.map((position) => {
      const bond = mockBonds.find((b) => b.id === position.bondId)
      if (!bond) return null

      const annualYield = calculateTotalYield(position.bondId)
      const couponPayout = calculateCouponPayout(position.bondId)
      const couponStatus = canClaimCoupon(position.bondId)

      return {
        ...position,
        bond,
        annualYield,
        couponPayout,
        couponStatus,
        value: position.tokens * bond.tokenPrice
      }
    }).filter(Boolean)

    setPositions(positionsWithBonds)
    setTotalInvested(calculateTotalInvested())
    setPortfolioValue(calculatePortfolioValue())
    setTotalYield(positionsWithBonds.reduce((sum, p: any) => sum + (p.annualYield || 0), 0))
    setPortfolioAllocation(generatePortfolioAllocation())

    // Generate combined yield history from all positions
    if (positionsWithBonds.length > 0 && positionsWithBonds[0]?.bondId) {
  const firstBondId = positionsWithBonds[0].bondId
  setYieldData(generateYieldHistory(firstBondId))
}
}

  const handleCouponPayout = (bondId: string) => {
    const result = simulateCouponPayout(bondId)
    if (result.success) {
      alert(`Coupon payout successful! You received ₹${result.amount.toFixed(2)}`)
      setRefreshKey(k => k + 1)
    } else {
      alert(result.message)
    }
  }

  // Calculate ROI and profit/loss
  const initialBalance = 10000
  const currentTotal = balance + portfolioValue
  const totalProfit = currentTotal - initialBalance
  const roi = totalInvested > 0 ? ((totalProfit / initialBalance) * 100) : 0

  // Calculate total coupon received
  const totalCouponsReceived = transactions
    .filter(t => t.type === "coupon")
    .reduce((sum, t) => sum + t.amount, 0)

  const nextPayoutDate = new Date()
  nextPayoutDate.setMonth(nextPayoutDate.getMonth() + 1)

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Dashboard
          </h1>
          <p className="text-gray-600">
            Overview of your portfolio and investments
          </p>
        </div>

        {/* Balance Card */}
        <div className="mb-8">
          <BalanceCard balance={balance} label="Available Balance" />
        </div>

        {/* Enhanced Stats Grid */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="text-sm text-gray-500 mb-1">Total Invested</div>
            <div className="text-3xl font-bold text-gray-900">
              ₹{totalInvested.toLocaleString()}
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="text-sm text-gray-500 mb-1">Portfolio Value</div>
            <div className="text-3xl font-bold text-gray-900">
              ₹{portfolioValue.toLocaleString()}
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-1">
              <div className="text-sm text-gray-500">Total Profit/Loss</div>
              {totalProfit >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-600" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-600" />
              )}
            </div>
            <div className={`text-3xl font-bold ${totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {totalProfit >= 0 ? '+' : ''}₹{totalProfit.toFixed(2)}
            </div>
            <div className="text-xs text-gray-500 mt-1">ROI: {roi.toFixed(2)}%</div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="text-sm text-gray-500 mb-1">Coupons Received</div>
            <div className="text-3xl font-bold text-green-600">
              ₹{totalCouponsReceived.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Yield Chart */}
          {yieldData.length > 0 && (
            <YieldChart data={yieldData} />
          )}

          {/* Portfolio Allocation */}
          {portfolioAllocation.length > 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Portfolio Allocation
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={portfolioAllocation}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {portfolioAllocation.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `₹${value.toLocaleString()}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center justify-center">
              <p className="text-gray-500">No portfolio allocation data</p>
            </div>
          )}
        </div>

        {/* Positions */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Your Bonds</h2>
            <Link
              href="/bonds"
              className="text-blue-600 hover:text-blue-700 font-medium flex items-center"
            >
              Browse More Bonds
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>

          {positions.length === 0 ? (
            <div className="text-center py-12">
              <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">You don't have any bond positions yet.</p>
              <Link
                href="/bonds"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
              >
                Start Investing
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {positions.map((position: any) => (
                <div
                  key={position.bondId}
                  className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-xl font-semibold text-gray-900">
                          {position.bond.name}
                        </h3>
                        <Link
                          href={`/bonds/${position.bondId}`}
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          View Details
                        </Link>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <div className="text-gray-500">Tokens</div>
                          <div className="font-semibold text-gray-900">
                            {position.tokens.toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-gray-500">Value</div>
                          <div className="font-semibold text-gray-900">
                            ₹{position.value.toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-gray-500">Annual Yield</div>
                          <div className="font-semibold text-green-600">
                            ₹{position.annualYield?.toFixed(2) || "0.00"}
                          </div>
                        </div>
                        <div>
                          <div className="text-gray-500">Coupon Rate</div>
                          <div className="font-semibold text-gray-900">
                            {position.bond.couponRate}%
                          </div>
                        </div>
                      </div>
                      {position.couponStatus && !position.couponStatus.canClaim && (
                        <div className="mt-3 text-xs text-amber-600 bg-amber-50 rounded-lg p-2 inline-block">
                          Next payout in {position.couponStatus.daysRemaining} day{position.couponStatus.daysRemaining !== 1 ? 's' : ''}
                        </div>
                      )}
                    </div>
                    <div className="mt-4 md:mt-0 md:ml-6">
                      <button
                        onClick={() => handleCouponPayout(position.bondId)}
                        disabled={!position.couponStatus?.canClaim}
                        className="px-4 py-2 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                      >
                        {position.couponStatus?.canClaim ? "Claim Coupon" : "Already Claimed"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Transaction History */}
        {transactions.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
            <div className="flex items-center gap-2 mb-6">
              <History className="h-6 w-6 text-gray-900" />
              <h2 className="text-2xl font-bold text-gray-900">Recent Transactions</h2>
            </div>
            <div className="space-y-3">
              {transactions.slice(0, 10).map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${
                      transaction.type === "purchase" ? "bg-blue-100" :
                      transaction.type === "coupon" ? "bg-green-100" :
                      "bg-purple-100"
                    }`}>
                      {transaction.type === "purchase" ? (
                        <DollarSign className="h-5 w-5 text-blue-600" />
                      ) : transaction.type === "coupon" ? (
                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-purple-600" />
                      )}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 capitalize">
                        {transaction.type === "purchase" ? "Bond Purchase" :
                         transaction.type === "coupon" ? "Coupon Payout" :
                         "Redemption"}
                      </div>
                      <div className="text-sm text-gray-500">
                        {transaction.bondName || "Unknown Bond"}
                        {transaction.tokens && ` • ${transaction.tokens.toLocaleString()} tokens`}
                      </div>
                      <div className="text-xs text-gray-400">
                        {new Date(transaction.date).toLocaleString("en-IN", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </div>
                    </div>
                  </div>
                  <div className={`text-lg font-bold ${
                    transaction.amount >= 0 ? "text-green-600" : "text-red-600"
                  }`}>
                    {transaction.amount >= 0 ? "+" : ""}₹{Math.abs(transaction.amount).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Next Payout Info */}
        {positions.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-blue-600 mb-1">Next Coupon Payout</div>
                <div className="text-xl font-semibold text-blue-900">
                  {nextPayoutDate.toLocaleDateString("en-IN", {
                    month: "long",
                    day: "numeric",
                    year: "numeric"
                  })}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-blue-600 mb-1">Estimated Amount</div>
                <div className="text-xl font-semibold text-blue-900">
                  ₹{totalYield.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
