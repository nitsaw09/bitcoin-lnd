import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from './transaction.entity';

@Injectable()
export class TransactionService {
  constructor(
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
  ) {}

  async findAll(): Promise<Transaction[]> {
    return this.transactionRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Transaction> {
    return this.transactionRepository.findOne({ where: { id } });
  }

  async create(fromAddress: string, toAddress: string, amount: number): Promise<Transaction> {
    const transaction = this.transactionRepository.create({
      fromAddress,
      toAddress,
      amount,
      status: 'pending',
    });
    return this.transactionRepository.save(transaction);
  }

  async updateStatus(id: string, status: string, txHash?: string): Promise<Transaction> {
    await this.transactionRepository.update(id, { status, txHash });
    return this.findOne(id);
  }
}