import { getUserPositions } from './mockData'
import { mockBonds } from './mockData'
import type { BondToken } from './mockData'

export interface YieldDataPoint {
  date: string
  yield: number
}

export function generateYieldHistory(bondId: string, days: number = 30): YieldDataPoint[] {
  const positions = getUserPositions()
  const position = positions.find(p => p.bondId === bondId)
  if (!position) return []
  
  const bond = mockBonds.find(b => b.id === bondId)
  if (!bond) return []
  
  const data: YieldDataPoint[] = []
  const today = new Date()
  
  for (let i = days; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    
    // Simulate yield calculation (in real app, this would be more complex)
    const annualYield = (position.tokens / bond.totalTokens) * bond.couponRate * bond.faceValue
    const dailyYield = (annualYield / 365) * (days - i + 1)
    
    data.push({
      date: date.toISOString().split('T')[0],
      yield: dailyYield
    })
  }
  
  return data
}

export function calculatePortfolioValue(): number {
  const positions = getUserPositions()
  let totalValue = 0
  
  positions.forEach(position => {
    const bond = mockBonds.find(b => b.id === position.bondId)
    if (bond) {
      totalValue += position.tokens * bond.tokenPrice
    }
  })
  
  return totalValue
}

export function calculateTotalInvested(): number {
  const positions = getUserPositions()
  let totalInvested = 0
  
  positions.forEach(position => {
    const bond = mockBonds.find(b => b.id === position.bondId)
    if (bond) {
      totalInvested += position.tokens * bond.tokenPrice
    }
  })
  
  return totalInvested
}

export function generatePortfolioAllocation(): { name: string; value: number }[] {
  const positions = getUserPositions()
  const allocation: { name: string; value: number }[] = []
  
  positions.forEach(position => {
    const bond = mockBonds.find(b => b.id === position.bondId)
    if (bond) {
      allocation.push({
        name: bond.name,
        value: position.tokens * bond.tokenPrice
      })
    }
  })
  
  return allocation
}

