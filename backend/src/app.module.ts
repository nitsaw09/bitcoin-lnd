import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WalletModule } from './wallet/wallet.module';
import { TransactionModule } from './transaction/transaction.module';
import { ChannelModule } from './channel/channel.module';
import { InvoiceModule } from './invoice/invoice.module';
import { LndModule } from './lnd/lnd.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      autoLoadEntities: true,
      synchronize: process.env.NODE_ENV === 'development',
    }),
    LndModule,
    WalletModule,
    TransactionModule,
    ChannelModule,
    InvoiceModule,
    HealthModule,
  ],
})
export class AppModule {}