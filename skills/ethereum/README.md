# Ethereum MCP

Model Context Protocol server for Ethereum on-chain data.

## Installation
```bash
git clone https://github.com/patmilkgallon/ethereum-mcp ~/.ethereum-mcp
cd ~/.ethereum-mcp
npm install
npm run build
```

## Configuration
Add to your `mcporter.json` or Claude config:
```json
{
  "mcpServers": {
    "ethereum": {
      "command": "node ~/.ethereum-mcp/dist/index.js",
      "env": {
        "ETHERSCAN_API_KEY": "your_key_here"
      }
    }
  }
}
```

## Available Tools
- `ethereum.smart_get_eth_price` - Get ETH price (triple fallback: Etherscan > CoinGecko > DefiLlama)
- `ethereum.get_balance` - Get ETH balance for address
- `ethereum.resolve_ens` - Resolve ENS name to address
- `ethereum.get_contract_abi` - Fetch verified contract ABI
- `ethereum.read_contract` - Call read-only contract methods

## Usage Examples
```bash
mcporter call ethereum.smart_get_eth_price
mcporter call ethereum.get_balance '{"address": "vitalik.eth"}'
mcporter call ethereum.resolve_ens '{"name": "vitalik.eth"}'
```
