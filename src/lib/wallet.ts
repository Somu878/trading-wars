import 'dotenv/config';
import { createWalletClient, http, parseEther, parseUnits } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { sepolia, baseSepolia, arbitrumSepolia } from 'viem/chains';

export const CHAINS = {
  sepolia: {
    ...sepolia,
    rpc: process.env.SEPOLIA_RPC || 'https://ethereum-sepolia-rpc.publicnode.com',
  },
  baseSepolia: {
    ...baseSepolia,
    rpc: process.env.BASE_SEPOLIA_RPC || 'https://base-sepolia-rpc.publicnode.com',
  },
  arbitrumSepolia: {
    ...arbitrumSepolia,
    rpc: process.env.ARBITRUM_SEPOLIA_RPC || 'https://arbitrum-sepolia-rpc.publicnode.com',
  },
} as const;

export type ChainName = keyof typeof CHAINS;

const privateKey = process.env.WALLET_PRIVATE_KEY || '0x0000000000000000000000000000000000000000000000000000000000000000';

export const account = privateKeyToAccount(privateKey as `0x${string}`);

export function getWalletClient(chain: ChainName) {
  const chainConfig = CHAINS[chain];
  return createWalletClient({
    account,
    chain: chainConfig,
    transport: http(chainConfig.rpc),
  });
}

export const TESTNET_TOKENS: Record<ChainName, Record<string, { address: string; decimals: number }>> = {
  sepolia: {
    ETH: { address: '0x0000000000000000000000000000000000000000', decimals: 18 },
    WETH: { address: '0xf5306E0248E76b5De2a57107839f742cD44f77f6', decimals: 18 },
    USDC: { address: '0xda9d1442F378FA0cb6d7B5D5b6c6c4F7F8a5c9d2', decimals: 6 },
  },
  baseSepolia: {
    ETH: { address: '0x0000000000000000000000000000000000000000', decimals: 18 },
    WETH: { address: '0x4200000000000000000000000000000000000006', decimals: 18 },
    USDC: { address: '0x036CbD538f2e49f6fb2b50A69B5d5b4E2F2a3F8B', decimals: 6 },
  },
  arbitrumSepolia: {
    ETH: { address: '0x0000000000000000000000000000000000000000', decimals: 18 },
    WETH: { address: '0x980B62DaD2d20fAfd45b00Ed1c1F7E40D5a25047', decimals: 18 },
    USDC: { address: '0x1c3D7E23b48A38D4d5b2f4f4E4d4F4d4F4d4F4d4', decimals: 6 },
  },
};

export function parseTokenAmount(amount: number, decimals: number): bigint {
  return parseUnits(amount.toString(), decimals);
}

export function formatTokenAmount(amount: bigint, decimals: number): string {
  return parseFloat(formatUnits(amount, decimals)).toFixed(4);
}

import { formatUnits } from 'viem';
