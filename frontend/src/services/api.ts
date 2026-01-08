import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8081';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Wallet {
  id: string;
  address: string;
  balance: number;
  label?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  fromAddress: string;
  toAddress: string;
  amount: number;
  txHash?: string;
  status: string;
  createdAt: string;
}

export interface Channel {
  id: string;
  channelId: string;
  remotePubkey: string;
  capacity: number;
  localBalance: number;
  remoteBalance: number;
  status: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  paymentRequest: string;
  amount: number;
  description?: string;
  status: string;
  paymentHash?: string;
  expiresAt?: string;
  settledAt?: string;
  createdAt: string;
  updatedAt: string;
}

export const walletService = {
  getAll: () => api.get<Wallet[]>('/wallets'),
  getOne: (id: string) => api.get<Wallet>(`/wallets/${id}`),
  create: (data: { address: string; label?: string }) => api.post<Wallet>('/wallets', data),
  updateBalance: (id: string, balance: number) => api.put<Wallet>(`/wallets/${id}/balance`, { balance }),
};

export const transactionService = {
  getAll: () => api.get<Transaction[]>('/transactions'),
  getOne: (id: string) => api.get<Transaction>(`/transactions/${id}`),
  create: (data: { fromAddress: string; toAddress: string; amount: number }) => 
    api.post<Transaction>('/transactions', data),
  updateStatus: (id: string, status: string, txHash?: string) => 
    api.put<Transaction>(`/transactions/${id}/status`, { status, txHash }),
};

export const channelService = {
  getAll: () => api.get<Channel[]>('/channels'),
  getOne: (id: string) => api.get<Channel>(`/channels/${id}`),
  openChannel: (data: {
    nodePubkey: string;
    localFundingAmount: number;
  }) => api.post<Channel>('/channels/open', data),
  closeChannel: (id: string) => api.put<Channel>(`/channels/${id}/close`, {}),
};

export const invoiceService = {
  getAll: () => api.get<Invoice[]>('/invoices'),
  getOne: (id: string) => api.get<Invoice>(`/invoices/${id}`),
  create: (data: { amount: number; description?: string }) => 
    api.post<Invoice>('/invoices', data),
  payInvoice: (paymentRequest: string) => 
    api.post('/invoices/pay', { paymentRequest }),
};

export const lightningService = {
  getNodeInfo: () => api.get('/lightning/info'),
  getWalletBalance: () => api.get('/lightning/wallet-balance'),
  getChannelBalance: () => api.get('/lightning/channel-balance'),
};

export default api;