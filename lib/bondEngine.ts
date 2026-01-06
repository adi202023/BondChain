import { BondToken, getUserPositions, getUserBalance, setUserBalance, addUserPosition, addCouponPayout, mockBonds, getLastPayoutDate, addTransaction } from './mockData'

export function calculateYield(userTokens: number, bond: BondToken): number {
  if (bond.totalTokens === 0) return 0
  return (userTokens / bond.totalTokens) * bond.couponRate * bond.faceValue
}

export function calculateTotalYield(bondId: string): number {
  const positions = getUserPositions()
  const position = positions.find(p => p.bondId === bondId)
  if (!position) return 0
  
  const bond = mockBonds.find((b: BondToken) => b.id === bondId)
  if (!bond) return 0
  
  return calculateYield(position.tokens, bond)
}

export function calculateCouponPayout(bondId: string): number {
  const positions = getUserPositions()
  const position = positions.find(p => p.bondId === bondId)
  if (!position) return 0
  
  const bond = mockBonds.find((b: BondToken) => b.id === bondId)
  if (!bond) return 0
  
  // Annual coupon payment per token
  const couponPerToken = (bond.couponRate / 100) * bond.faceValue
  return position.tokens * couponPerToken
}

export function buyBondTokens(bondId: string, quantity: number): { success: boolean; message: string } {
  const bond = mockBonds.find((b: BondToken) => b.id === bondId)
  if (!bond) {
    return { success: false, message: 'Bond not found' }
  }
  
  const totalCost = bond.tokenPrice * quantity
  const currentBalance = getUserBalance()
  
  if (totalCost > currentBalance) {
    return { success: false, message: 'Insufficient balance' }
  }
  
  if (quantity > bond.totalTokens) {
    return { success: false, message: 'Not enough tokens available' }
  }
  
  setUserBalance(currentBalance - totalCost)
  addUserPosition(bondId, quantity)
  
  // Add transaction
  addTransaction({
    id: `purchase-${Date.now()}`,
    type: "purchase",
    bondId,
    bondName: bond.name,
    amount: -totalCost,
    tokens: quantity,
    date: new Date().toISOString()
  })
  
  return { success: true, message: 'Purchase successful' }
}

export function simulateCouponPayout(bondId: string): { success: boolean; amount: number; message: string } {
  const payout = calculateCouponPayout(bondId)
  
  if (payout === 0) {
    return { success: false, amount: 0, message: 'No tokens owned for this bond' }
  }
  
  // Check if payout was already claimed in the current period (30 days)
  const lastPayoutDate = getLastPayoutDate(bondId)
  if (lastPayoutDate) {
    const lastPayout = new Date(lastPayoutDate)
    const today = new Date()
    const daysSinceLastPayout = Math.floor((today.getTime() - lastPayout.getTime()) / (1000 * 60 * 60 * 24))
    
    if (daysSinceLastPayout < 30) {
      const daysRemaining = 30 - daysSinceLastPayout
      return { 
        success: false, 
        amount: 0, 
        message: `Coupon already paid. Next payout available in ${daysRemaining} day${daysRemaining !== 1 ? 's' : ''}` 
      }
    }
  }
  
  const bond = mockBonds.find((b: BondToken) => b.id === bondId)
  const currentBalance = getUserBalance()
  setUserBalance(currentBalance + payout)
  addCouponPayout(bondId, payout)
  
  // Add transaction
  addTransaction({
    id: `coupon-${Date.now()}`,
    type: "coupon",
    bondId,
    bondName: bond?.name,
    amount: payout,
    date: new Date().toISOString()
  })
  
  return { success: true, amount: payout, message: 'Coupon payout successful' }
}

export function canClaimCoupon(bondId: string): { canClaim: boolean; daysRemaining: number } {
  const lastPayoutDate = getLastPayoutDate(bondId)
  if (!lastPayoutDate) {
    return { canClaim: true, daysRemaining: 0 }
  }
  
  const lastPayout = new Date(lastPayoutDate)
  const today = new Date()
  const daysSinceLastPayout = Math.floor((today.getTime() - lastPayout.getTime()) / (1000 * 60 * 60 * 24))
  const daysRemaining = Math.max(0, 30 - daysSinceLastPayout)
  
  return { canClaim: daysRemaining === 0, daysRemaining }
}

export function getDaysToMaturity(maturityDate: string): number {
  const today = new Date()
  const maturity = new Date(maturityDate)
  const diffTime = maturity.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}

export function isMatured(maturityDate: string): boolean {
  return getDaysToMaturity(maturityDate) <= 0
}

