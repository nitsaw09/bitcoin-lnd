import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as LndGrpc from 'lnd-grpc';
import * as fs from 'fs';

@Injectable()
export class LndService implements OnModuleInit {
  private readonly logger = new Logger(LndService.name);
  private grpc: any;

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    await this.initializeLnd();
  }

  private async initializeLnd() {
    try {
      const lndHost = this.configService.get('LND_HOST', 'localhost:10009');
      const tlsCertPath = this.configService.get('LND_TLS_CERT_PATH', '/lnd/tls.cert');
      const macaroonPath = this.configService.get('LND_MACAROON_PATH', '/lnd/data/chain/bitcoin/regtest/admin.macaroon');

      // Create LND connection
      this.grpc = new LndGrpc({
        host: lndHost,
        cert: tlsCertPath,
        macaroon: macaroonPath,
        waitForCert: true,
        waitForMacaroon: true,
      });

      // Connect to LND
      await this.grpc.connect();

      const { Lightning } = this.grpc.services;

      // Check if wallet is locked and unlock if needed
      if (this.grpc.state === 'locked') {
        await this.grpc.activateLightning();
        this.logger.log('LND wallet unlocked and activated');
      }
      
      // Test if wallet is active by trying to get info
      try {
        const info = await Lightning.getInfo({});
        this.logger.log('LND gRPC connection established successfully');
        this.logger.log(`Connected to LND node: ${info.alias}`);
      } catch (error) {
        this.logger.log(`LND connected but wallet: ${error}`);
      }
    } catch (error) {
      this.logger.warn('Failed to connect to LND, but continuing without it:', error);
      // Don't throw error to allow the app to start without LND connection
    }
  }

  async getInfo() {
    const { Lightning } = this.grpc.services;
    return await Lightning.getInfo({});
  }

  async getWalletBalance() {
    const { Lightning } = this.grpc.services;
    return await Lightning.walletBalance({});
  }

  async getChannelBalance() {
    const { Lightning } = this.grpc.services;
    return await Lightning.channelBalance({});
  }

  async listChannels() {
    if (!this.grpc || !this.grpc.services || !this.grpc.services.Lightning) {
      throw new Error('Lightning service not available');
    }
    const { Lightning } = this.grpc.services;
    return await Lightning.listChannels({});
  }

  async listInvoices() {
    if (!this.grpc || !this.grpc.services || !this.grpc.services.Lightning) {
      throw new Error('Lightning service not available');
    }
    const { Lightning } = this.grpc.services;
    return await Lightning.listInvoices({});
  }

  async createInvoice(amount: number, memo?: string) {
    if (!this.grpc || !this.grpc.services || !this.grpc.services.Lightning) {
      throw new Error('Lightning service not available');
    }
    const { Lightning } = this.grpc.services;
    return await Lightning.addInvoice({
      value: amount.toString(),
      memo: memo || '',
      expiry: '3600',
    });
  }

  async sendPayment(paymentRequest: string) {
    if (!this.grpc || !this.grpc.services || !this.grpc.services.Lightning) {
      throw new Error('Lightning service not available');
    }
    const { Lightning } = this.grpc.services;
    return await Lightning.sendPaymentSync({
      payment_request: paymentRequest,
    });
  }

  async openChannel(nodePubkey: string, localFundingAmount: number) {
    if (!this.grpc || !this.grpc.services || !this.grpc.services.Lightning) {
      throw new Error('Lightning service not available');
    }
    const { Lightning } = this.grpc.services;
    
    // Try different method names
    if (Lightning.openChannel) {
      return await Lightning.openChannel({
        node_pubkey: Buffer.from(nodePubkey, 'hex'),
        local_funding_amount: localFundingAmount.toString(),
        push_sat: '0',
        target_conf: 3,
      });
    } else if (Lightning.openChannelSync) {
      return await Lightning.openChannelSync({
        node_pubkey: Buffer.from(nodePubkey, 'hex'),
        local_funding_amount: localFundingAmount.toString(),
        push_sat: '0',
        target_conf: 3,
      });
    } else {
      throw new Error('openChannel method not available');
    }
  }

  async closeChannel(channelPoint: string) {
    const { Lightning } = this.grpc.services;
    const [fundingTxid, outputIndex] = channelPoint.split(':');
    return await Lightning.closeChannel({
      channel_point: {
        funding_txid_str: fundingTxid,
        output_index: parseInt(outputIndex),
      },
    });
  }
}