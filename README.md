# Web3Bridge — CSV to Smart Contract

> Convert CSV database files into Solidity smart contracts, compile, and deploy locally via Hardhat.

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Start everything (Hardhat node + Server + React client)
```bash
npm run dev
```

This will start:
- **Hardhat Node** on `http://localhost:8545`
- **Express Server** on `http://localhost:3001`
- **React App** on `http://localhost:5173`

### 3. Use the app
1. Open `http://localhost:5173` in your browser
2. Upload a CSV file (see `sample/users.csv` for an example)
3. Preview the generated Solidity contract
4. Click "Deploy" to compile and deploy to your local blockchain
5. Get the contract address!

## 📁 Project Structure

```
web3Bridge/
├── client/          # React frontend (Vite)
├── server/          # Express backend
│   └── generator/   # CSV parser + Solidity generator
├── contracts/       # Generated .sol files
├── scripts/         # Hardhat deploy script
├── sample/          # Sample CSV files
└── hardhat.config.js
```

## 🧾 CSV Format

Your CSV should have:
- A header row with column names
- Data rows with values

Numbers are automatically mapped to `uint256`, everything else to `string`.

### Example:
```csv
id,name,email
1,Alice,alice@email.com
2,Bob,bob@email.com
```

## ⚙️ Tech Stack
- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **Blockchain**: Hardhat + Solidity 0.8.20
