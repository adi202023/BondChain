# BondChain - Fractional Government Bonds Platform

A Next.js 14 application that enables students and retail investors to buy fractional government bond tokens, pay using stablecoins, and track yield in real-time.

## Features

- 🏛️ **Fractional Bond Ownership**: Buy government bonds starting at ₹100
- 💰 **Stablecoin Payments**: Pay using USDC (simulated)
- 📈 **Real-time Yield Tracking**: Monitor your returns with interactive charts
- 💳 **Coupon Payouts**: Simulate and receive coupon payments
- 📊 **Portfolio Dashboard**: Track all your investments in one place
- 🎓 **Educational Content**: Learn about bonds, yield, and low-risk investing

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Recharts** (for data visualization)
- **Lucide React** (for icons)

## Getting Started

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
/app
 ├─ page.tsx                 # Landing page
 ├─ dashboard/page.tsx       # Portfolio dashboard
 ├─ bonds/page.tsx           # All bonds listing
 ├─ bonds/[id]/page.tsx      # Bond detail page
 ├─ layout.tsx               # Root layout
 └─ globals.css              # Global styles

/components
 ├─ Navbar.tsx               # Navigation bar
 ├─ BondCard.tsx             # Bond card component
 ├─ YieldChart.tsx           # Yield visualization
 ├─ BuyModal.tsx             # Purchase modal
 └─ BalanceCard.tsx          # Balance display

/lib
 ├─ mockData.ts              # Mock data and state management
 ├─ bondEngine.ts            # Bond calculation logic
 └─ tokenSimulator.ts        # Yield and portfolio simulation
```

## Usage

1. **Browse Bonds**: Navigate to the Bonds page to see available government securities
2. **View Details**: Click on any bond to see detailed information and charts
3. **Invest**: Click "Invest Now" to purchase bond tokens using your USDC balance
4. **Dashboard**: View your portfolio, track yields, and claim coupon payouts
5. **Learn**: Read the educational content on bond detail pages

## Mock Data

- Starting balance: ₹10,000 USDC
- 3 pre-configured government bonds
- All data is stored in-memory (resets on page refresh)

## Features for Judges

- ✅ Clean, modern fintech UI design
- ✅ Fully responsive layout
- ✅ Real-time yield calculations
- ✅ Interactive charts and visualizations
- ✅ Educational content for students
- ✅ Simulated Web3 functionality
- ✅ No external dependencies or APIs required

## Build for Production

```bash
npm run build
npm start
```

## License

MIT

