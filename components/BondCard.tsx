"use client"

import Link from "next/link"
import { BondToken } from "@/lib/mockData"
import { ArrowRight } from "lucide-react"

interface BondCardProps {
  bond: BondToken
}

export function BondCard({ bond }: BondCardProps) {
  const maturityDate = new Date(bond.maturityDate).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric"
  })

  return (
    <Link href={`/bonds/${bond.id}`}>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow cursor-pointer">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-1">
              {bond.name}
            </h3>
            <p className="text-sm text-gray-500">{maturityDate}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-green-600">
              {bond.couponRate}%
            </div>
            <div className="text-xs text-gray-500">Coupon Rate</div>
          </div>
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-gray-100">
          <div>
            <div className="text-sm text-gray-500">Token Price</div>
            <div className="text-lg font-semibold text-gray-900">
              ₹{bond.tokenPrice.toLocaleString()}
            </div>
          </div>
          <div className="flex items-center text-blue-600 font-medium">
            Invest
            <ArrowRight className="ml-2 h-4 w-4" />
          </div>
        </div>
      </div>
    </Link>
  )
}

