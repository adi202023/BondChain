"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { mockBonds } from "@/lib/mockData"
import { getUserPositions, getUserBalance } from "@/lib/mockData"
import { calculateYield, calculateCouponPayout, simulateCouponPayout, getDaysToMaturity, canClaimCoupon } from "@/lib/bondEngine"
import { generateYieldHistory } from "@/lib/tokenSimulator"
import { YieldChart } from "@/components/YieldChart"
import { BuyModal } from "@/components/BuyModal"
import { BalanceCard } from "@/components/BalanceCard"
import type { BondToken } from "@/lib/mockData"
import { ArrowLeft, TrendingUp, Calendar, DollarSign } from "lucide-react"

export default function BondDetailPage() {
  const params = useParams()
  const router = useRouter()
  const bondId = params.id as string

  const [bond, setBond] = useState<BondToken | null>(null)
  const [balance, setBalance] = useState(0)
  const [userTokens, setUserTokens] = useState(0)
  const [yieldData, setYieldData] = useState<any[]>([])
  const [isBuyModalOpen, setIsBuyModalOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const loadData = () => {
    setBalance(getUserBalance())
    const positions = getUserPositions()
    const position = positions.find((p) => p.bondId === bondId)
    setUserTokens(position?.tokens || 0)
    if (position) {
      setYieldData(generateYieldHistory(bondId))
    }
  }

  useEffect(() => {
    const foundBond = mockBonds.find((b) => b.id === bondId)
    if (!foundBond) {
      router.push("/bonds")
      return
    }
    setBond(foundBond)
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bondId, refreshKey])

  const handleBuySuccess = () => {
    setRefreshKey((k) => k + 1)
    loadData()
  }

  const handleCouponPayout = () => {
    const result = simulateCouponPayout(bondId)
    if (result.success) {
      alert(`Coupon payout successful! You received ₹${result.amount.toFixed(2)}`)
      loadData()
    } else {
      alert(result.message)
    }
  }

  if (!bond) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>
  }

  const maturityDate = new Date(bond.maturityDate).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric"
  })
  const daysToMaturity = getDaysToMaturity(bond.maturityDate)
  const annualYield = userTokens > 0 ? calculateYield(userTokens, bond) : 0
  const couponPayout = userTokens > 0 ? calculateCouponPayout(bondId) : 0
  const couponStatus = canClaimCoupon(bondId)

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <button
          onClick={() => router.back()}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Bonds
        </button>

        <div className="grid lg:grid-cols-3 gap-8 mb-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Bond Header */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {bond.name}
                  </h1>
                  <p className="text-gray-600">{bond.description}</p>
                </div>
                <div className="mt-4 md:mt-0 text-right">
                  <div className="text-4xl font-bold text-green-600 mb-1">
                    {bond.couponRate}%
                  </div>
                  <div className="text-sm text-gray-500">Coupon Rate</div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-gray-100">
                <div>
                  <div className="text-sm text-gray-500 mb-1">Token Price</div>
                  <div className="text-xl font-semibold text-gray-900">
                    ₹{bond.tokenPrice.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">Face Value</div>
                  <div className="text-xl font-semibold text-gray-900">
                    ₹{bond.faceValue.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">Maturity</div>
                  <div className="text-xl font-semibold text-gray-900">
                    {maturityDate.split(" ")[1]}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">Days Left</div>
                  <div className="text-xl font-semibold text-gray-900">
                    {daysToMaturity}
                  </div>
                </div>
              </div>
            </div>

            {/* Yield Chart */}
            {userTokens > 0 && (
              <YieldChart data={yieldData} bondName={bond.name} />
            )}

            {/* Education Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Education
              </h2>
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    What is a Government Bond?
                  </h3>
                  <p className="text-gray-600">
                    A government bond is a debt security issued by the government to raise money. When you buy a bond, you're lending money to the government. In return, you receive regular interest payments (coupons) and get your principal back at maturity.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    How Yield Works
                  </h3>
                  <p className="text-gray-600">
                    Yield is the return you earn on your investment. The coupon rate determines your annual interest payment. For example, a 7.25% coupon rate on a ₹1,000 bond means you receive ₹72.50 per year in interest payments.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Why This is Low Risk
                  </h3>
                  <p className="text-gray-600">
                    Government bonds are considered one of the safest investments because they're backed by the government's ability to tax and print money. Default risk is extremely low, making them ideal for conservative investors and students learning about investing.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <BalanceCard balance={balance} />

            {userTokens > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Your Position
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tokens Owned</span>
                    <span className="font-semibold">{userTokens.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Annual Yield</span>
                    <span className="font-semibold text-green-600">
                      ₹{annualYield.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Coupon Payout</span>
                    <span className="font-semibold">
                      ₹{couponPayout.toFixed(2)}
                    </span>
                  </div>
                  {couponStatus.daysRemaining > 0 && (
                    <div className="text-xs text-amber-600 bg-amber-50 rounded-lg p-2 text-center">
                      Next payout in {couponStatus.daysRemaining} day{couponStatus.daysRemaining !== 1 ? 's' : ''}
                    </div>
                  )}
                  <button
                    onClick={handleCouponPayout}
                    disabled={!couponStatus.canClaim}
                    className="w-full px-4 py-3 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {couponStatus.canClaim ? "Simulate Coupon Payout" : "Coupon Already Claimed"}
                  </button>
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Investment Details
              </h3>
              <button
                onClick={() => setIsBuyModalOpen(true)}
                className="w-full px-4 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
              >
                Invest Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {bond && (
        <BuyModal
          bond={bond}
          isOpen={isBuyModalOpen}
          onClose={() => setIsBuyModalOpen(false)}
          onSuccess={handleBuySuccess}
        />
      )}
    </div>
  )
}

