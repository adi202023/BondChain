"use client"

import { useState, useMemo } from "react"
import { BondCard } from "@/components/BondCard"
import { mockBonds } from "@/lib/mockData"
import { getUserPositions } from "@/lib/mockData"
import { getDaysToMaturity } from "@/lib/bondEngine"
import { Search, Filter, TrendingUp, Calendar, DollarSign, BarChart3 } from "lucide-react"
import type { BondToken } from "@/lib/mockData"

type SortOption = "yield-desc" | "yield-asc" | "maturity-desc" | "maturity-asc" | "price-desc" | "price-asc"

export default function BondsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<SortOption>("yield-desc")
  const [minYield, setMinYield] = useState(0)
  const userPositions = getUserPositions()

  // Calculate bond statistics
  const bondStats = useMemo(() => {
    const totalBonds = mockBonds.length
    const avgYield = mockBonds.reduce((sum, b) => sum + b.couponRate, 0) / totalBonds
    const totalValue = mockBonds.reduce((sum, b) => sum + (b.tokenPrice * b.totalTokens), 0)
    const userOwnedCount = userPositions.length
    
    return {
      totalBonds,
      avgYield: avgYield.toFixed(2),
      totalValue,
      userOwnedCount
    }
  }, [userPositions])

  // Filter and sort bonds
  const filteredAndSortedBonds = useMemo(() => {
    let filtered = mockBonds.filter((bond) => {
      const matchesSearch = bond.name.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesYield = bond.couponRate >= minYield
      return matchesSearch && matchesYield
    })

    // Sort bonds
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "yield-desc":
          return b.couponRate - a.couponRate
        case "yield-asc":
          return a.couponRate - b.couponRate
        case "maturity-desc":
          return getDaysToMaturity(b.maturityDate) - getDaysToMaturity(a.maturityDate)
        case "maturity-asc":
          return getDaysToMaturity(a.maturityDate) - getDaysToMaturity(b.maturityDate)
        case "price-desc":
          return b.tokenPrice - a.tokenPrice
        case "price-asc":
          return a.tokenPrice - b.tokenPrice
        default:
          return 0
      }
    })

    return filtered
  }, [searchQuery, sortBy, minYield])

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Available Bonds
          </h1>
          <p className="text-gray-600">
            Choose from our selection of government securities
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="h-5 w-5 text-blue-600" />
              <div className="text-sm text-gray-500">Total Bonds</div>
            </div>
            <div className="text-2xl font-bold text-gray-900">{bondStats.totalBonds}</div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <div className="text-sm text-gray-500">Avg. Yield</div>
            </div>
            <div className="text-2xl font-bold text-gray-900">{bondStats.avgYield}%</div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="h-5 w-5 text-purple-600" />
              <div className="text-sm text-gray-500">Total Value</div>
            </div>
            <div className="text-2xl font-bold text-gray-900">₹{(bondStats.totalValue / 1000000).toFixed(1)}M</div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="h-5 w-5 text-orange-600" />
              <div className="text-sm text-gray-500">You Own</div>
            </div>
            <div className="text-2xl font-bold text-gray-900">{bondStats.userOwnedCount}</div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
          <div className="grid md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search bonds..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Min Yield Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Min Yield: {minYield}%
              </label>
              <input
                type="range"
                min="0"
                max="10"
                step="0.1"
                value={minYield}
                onChange={(e) => setMinYield(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>

            {/* Sort */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="yield-desc">Yield: High to Low</option>
                <option value="yield-asc">Yield: Low to High</option>
                <option value="maturity-desc">Maturity: Longest First</option>
                <option value="maturity-asc">Maturity: Shortest First</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="price-asc">Price: Low to High</option>
              </select>
            </div>
          </div>
        </div>

        {/* Bonds Grid */}
        {filteredAndSortedBonds.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <p className="text-gray-600 text-lg">No bonds found matching your criteria</p>
            <button
              onClick={() => {
                setSearchQuery("")
                setMinYield(0)
              }}
              className="mt-4 px-4 py-2 text-blue-600 hover:text-blue-700 font-medium"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAndSortedBonds.map((bond) => {
              const userPosition = userPositions.find(p => p.bondId === bond.id)
              return (
                <div key={bond.id} className="relative">
                  {userPosition && (
                    <div className="absolute top-4 right-4 z-10 bg-green-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                      Owned
                    </div>
                  )}
                  <BondCard bond={bond} />
                </div>
              )
            })}
          </div>
        )}

        {/* Comparison Section */}
        {filteredAndSortedBonds.length > 1 && (
          <div className="mt-12 bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Comparison</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Bond</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">Yield</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">Price</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">Maturity</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">Days Left</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAndSortedBonds.slice(0, 5).map((bond) => (
                    <tr key={bond.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-gray-900">{bond.name}</td>
                      <td className="py-3 px-4 text-right text-green-600 font-semibold">{bond.couponRate}%</td>
                      <td className="py-3 px-4 text-right text-gray-900">₹{bond.tokenPrice.toLocaleString()}</td>
                      <td className="py-3 px-4 text-right text-gray-600">
                        {new Date(bond.maturityDate).toLocaleDateString("en-IN", { year: "numeric", month: "short" })}
                      </td>
                      <td className="py-3 px-4 text-right text-gray-600">
                        {getDaysToMaturity(bond.maturityDate)} days
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
