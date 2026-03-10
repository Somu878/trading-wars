const COINGECKO_API = process.env.COINGECKO_API || 'https://api.coingecko.com/api/v3';

const TESTNET_TOKEN_ADDRESSES: Record<string, string> = {
  'sepolia:ETH': 'ethereum',
  'sepolia:WETH': 'weth',
  'sepolia:USDC': 'usd-coin',
  'baseSepolia:ETH': 'ethereum',
  'baseSepolia:WETH': 'weth',
  'baseSepolia:USDC': 'usd-coin',
  'arbitrumSepolia:ETH': 'ethereum',
  'arbitrumSepolia:WETH': 'weth',
  'arbitrumSepolia:USDC': 'usd-coin',
};

export async function getTokenPrice(chain: string, token: string): Promise<number> {
  const coingeckoId = TESTNET_TOKEN_ADDRESSES[`${chain}:${token}`];
  
  if (!coingeckoId) {
    console.warn(`No price mapping for ${chain}:${token}, returning 0`);
    return 0;
  }

  try {
    const response = await fetch(
      `${COINGECKO_API}/simple/price?ids=${coingeckoId}&vs_currencies=usd`
    );
    
    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.status}`);
    }
    
    const data = await response.json();
    return data[coingeckoId]?.usd || 0;
  } catch (error) {
    console.error(`Failed to get price for ${chain}:${token}:`, error);
    return 0;
  }
}

export async function getMultipleTokenPrices(
  pairs: Array<{ chain: string; token: string }>
): Promise<Record<string, number>> {
  const coingeckoIds = [...new Set(
    pairs.map(p => TESTNET_TOKEN_ADDRESSES[`${p.chain}:${p.token}`]).filter(Boolean)
  )];

  if (coingeckoIds.length === 0) {
    return {};
  }

  try {
    const response = await fetch(
      `${COINGECKO_API}/simple/price?ids=${coingeckoIds.join(',')}&vs_currencies=usd`
    );
    
    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    const prices: Record<string, number> = {};
    for (const pair of pairs) {
      const coingeckoId = TESTNET_TOKEN_ADDRESSES[`${pair.chain}:${pair.token}`];
      if (coingeckoId && data[coingeckoId]) {
        prices[`${pair.chain}:${pair.token}`] = data[coingeckoId].usd;
      }
    }
    
    return prices;
  } catch (error) {
    console.error('Failed to get multiple prices:', error);
    return {};
  }
}

export async function scanForArbitrage(): Promise<Array<{
  chainFrom: string;
  chainTo: string;
  token: string;
  priceFrom: number;
  priceTo: number;
  profitPct: number;
}>> {
  const chains = ['sepolia', 'baseSepolia', 'arbitrumSepolia'] as const;
  const tokens = ['ETH', 'WETH', 'USDC'];
  const opportunities: Array<{
    chainFrom: string;
    chainTo: string;
    token: string;
    priceFrom: number;
    priceTo: number;
    profitPct: number;
  }> = [];

  const prices: Record<string, Record<string, number>> = {};
  
  for (const chain of chains) {
    prices[chain] = {};
    for (const token of tokens) {
      const price = await getTokenPrice(chain, token);
      prices[chain][token] = price;
    }
  }

  for (let i = 0; i < chains.length; i++) {
    for (let j = 0; j < chains.length; j++) {
      if (i === j) continue;
      
      for (const token of tokens) {
        const priceFrom = prices[chains[i]][token];
        const priceTo = prices[chains[j]][token];
        
        if (priceFrom > 0 && priceTo > 0) {
          const profitPct = ((priceTo - priceFrom) / priceFrom) * 100;
          
          if (Math.abs(profitPct) > 0.5) {
            opportunities.push({
              chainFrom: chains[i],
              chainTo: chains[j],
              token,
              priceFrom,
              priceTo,
              profitPct,
            });
          }
        }
      }
    }
  }

  return opportunities.sort((a, b) => Math.abs(b.profitPct) - Math.abs(a.profitPct));
}
