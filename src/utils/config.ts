import { baseSepolia, mainnet, polygon, scrollSepolia } from 'wagmi/chains'
import { createWalletLinkConfig } from '@stability-nexus/walletlink'

export const config = createWalletLinkConfig({
  chains: [scrollSepolia, baseSepolia, polygon, mainnet],
  ssr: true,
})
