// Liste des endpoints RPC Solana avec fallback

export interface RPCEndpoint {
  name: string;
  url: string;
  isFree: boolean;
  rateLimit?: number;
  description: string;
}

export const RPC_ENDPOINTS: RPCEndpoint[] = [
  {
    name: 'Solana Devnet (Free)',
    url: 'https://api.devnet.solana.com',
    isFree: true,
    description: 'Réseau de test Solana - Gratuit'
  },
  {
    name: 'Solana Testnet (Free)',
    url: 'https://api.testnet.solana.com',
    isFree: true,
    description: 'Réseau de test Solana - Gratuit'
  },
  {
    name: 'Helius (Free Tier)',
    url: 'https://mainnet.helius-rpc.com/?api-key=YOUR_API_KEY',
    isFree: false,
    description: 'Service RPC professionnel - Nécessite une clé API'
  },
  {
    name: 'QuickNode (Free Tier)',
    url: 'https://YOUR_ENDPOINT.solana-mainnet.quiknode.pro/YOUR_TOKEN/',
    isFree: false,
    description: 'Service RPC professionnel - Nécessite une clé API'
  },
  {
    name: 'Alchemy (Free Tier)',
    url: 'https://solana-mainnet.g.alchemy.com/v2/YOUR_API_KEY',
    isFree: false,
    description: 'Service RPC professionnel - Nécessite une clé API'
  },
  {
    name: 'GenesysGo (Free Tier)',
    url: 'https://ssc-dao.genesysgo.net/',
    isFree: true,
    description: 'RPC communautaire - Gratuit avec limitations'
  },
  {
    name: 'Triton (Free Tier)',
    url: 'https://rpc.triton.one/',
    isFree: true,
    description: 'RPC communautaire - Gratuit avec limitations'
  }
];

export const getFreeEndpoints = (): RPCEndpoint[] => {
  return RPC_ENDPOINTS.filter(endpoint => endpoint.isFree);
};

export const getRecommendedEndpoints = (): RPCEndpoint[] => {
  return RPC_ENDPOINTS.filter(endpoint => 
    endpoint.isFree && 
    (endpoint.name.includes('Devnet') || endpoint.name.includes('Testnet'))
  );
};

export const DEFAULT_RPC_URL = 'https://api.devnet.solana.com';
