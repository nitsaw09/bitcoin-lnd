import { Controller, Get, Post, Body, Param, Put } from '@nestjs/common';
import { WalletService } from './wallet.service';

@Controller('wallets')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get()
  findAll() {
    return this.walletService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.walletService.findOne(id);
  }

  @Post()
  create(@Body() createWalletDto: { address: string; label?: string }) {
    return this.walletService.create(createWalletDto.address, createWalletDto.label);
  }

  @Put(':id/balance')
  updateBalance(@Param('id') id: string, @Body() updateBalanceDto: { balance: number }) {
    return this.walletService.updateBalance(id, updateBalanceDto.balance);
  }
}