export interface BondToken {
  id: string
  name: string
  couponRate: number
  maturityDate: string
  faceValue: number
  totalTokens: number
  tokenPrice: number
  description?: string
}

export interface UserPosition {
  bondId: string
  tokens: number
  purchaseDate: string
}

export interface CouponPayout {
  bondId: string
  amount: number
  date: string
}

export interface Transaction {
  id: string
  type: "purchase" | "coupon" | "redemption"
  bondId: string
  bondName?: string
  amount: number
  tokens?: number
  date: string
}

export const mockBonds: BondToken[] = [
  {
    id: "india-gsec-2030",
    name: "India G-Sec 2030",
    couponRate: 7.25,
    maturityDate: "2030-12-31",
    faceValue: 1000,
    totalTokens: 10000,
    tokenPrice: 950,
    description: "10-year Government Security with annual coupon payments"
  },
  {
    id: "india-gsec-2028",
    name: "India G-Sec 2028",
    couponRate: 6.75,
    maturityDate: "2028-06-30",
    faceValue: 1000,
    totalTokens: 15000,
    tokenPrice: 980,
    description: "Short-term Government Security ideal for conservative investors"
  },
  {
    id: "india-gsec-2035",
    name: "India G-Sec 2035",
    couponRate: 7.5,
    maturityDate: "2035-03-31",
    faceValue: 1000,
    totalTokens: 8000,
    tokenPrice: 920,
    description: "Long-term Government Security with higher yield potential"
  }
]

// In-memory storage for user data
let userBalance = 10000 // USDC
let userPositions: UserPosition[] = []
let couponHistory: CouponPayout[] = []
let lastPayoutDates: Record<string, string> = {} // bondId -> last payout date
let transactionHistory: Transaction[] = []

export function getUserBalance(): number {
  return userBalance
}

export function setUserBalance(amount: number): void {
  userBalance = amount
}

export function getUserPositions(): UserPosition[] {
  return userPositions
}

export function addUserPosition(bondId: string, tokens: number): void {
  const existing = userPositions.find(p => p.bondId === bondId)
  if (existing) {
    existing.tokens += tokens
  } else {
    userPositions.push({
      bondId,
      tokens,
      purchaseDate: new Date().toISOString()
    })
  }
}

export function getCouponHistory(): CouponPayout[] {
  return couponHistory
}

export function addCouponPayout(bondId: string, amount: number): void {
  const payoutDate = new Date().toISOString()
  couponHistory.push({
    bondId,
    amount,
    date: payoutDate
  })
  lastPayoutDates[bondId] = payoutDate
}

export function getLastPayoutDate(bondId: string): string | null {
  return lastPayoutDates[bondId] || null
}

export function addTransaction(transaction: Transaction): void {
  transactionHistory.unshift(transaction) // Add to beginning
  // Keep only last 50 transactions
  if (transactionHistory.length > 50) {
    transactionHistory = transactionHistory.slice(0, 50)
  }
}

export function getTransactionHistory(): Transaction[] {
  return transactionHistory
}

export function resetData(): void {
  userBalance = 10000
  userPositions = []
  couponHistory = []
  lastPayoutDates = {}
  transactionHistory = []
}

