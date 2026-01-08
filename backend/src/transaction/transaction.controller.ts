import { Controller, Get, Post, Body, Param, Put } from '@nestjs/common';
import { TransactionService } from './transaction.service';

@Controller('transactions')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Get()
  findAll() {
    return this.transactionService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.transactionService.findOne(id);
  }

  @Post()
  create(@Body() createTransactionDto: { fromAddress: string; toAddress: string; amount: number }) {
    return this.transactionService.create(
      createTransactionDto.fromAddress,
      createTransactionDto.toAddress,
      createTransactionDto.amount,
    );
  }

  @Put(':id/status')
  updateStatus(@Param('id') id: string, @Body() updateStatusDto: { status: string; txHash?: string }) {
    return this.transactionService.updateStatus(id, updateStatusDto.status, updateStatusDto.txHash);
  }
}