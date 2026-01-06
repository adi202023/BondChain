"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { YieldDataPoint } from "@/lib/tokenSimulator"

interface YieldChartProps {
  data: YieldDataPoint[]
  bondName?: string
}

export function YieldChart({ data, bondName }: YieldChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <p className="text-gray-500 text-center">No yield data available</p>
      </div>
    )
  }

  const chartData = data.map(item => ({
    date: new Date(item.date).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
    yield: Number(item.yield.toFixed(2))
  }))

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        {bondName ? `${bondName} - Yield Over Time` : "Yield Over Time"}
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="date" 
            stroke="#888"
            style={{ fontSize: "12px" }}
          />
          <YAxis 
            stroke="#888"
            style={{ fontSize: "12px" }}
            tickFormatter={(value) => `₹${value}`}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: "white", 
              border: "1px solid #e5e5e5",
              borderRadius: "8px"
            }}
            formatter={(value: number) => [`₹${value.toFixed(2)}`, "Yield"]}
          />
          <Line 
            type="monotone" 
            dataKey="yield" 
            stroke="#10b981" 
            strokeWidth={2}
            dot={{ fill: "#10b981", r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

