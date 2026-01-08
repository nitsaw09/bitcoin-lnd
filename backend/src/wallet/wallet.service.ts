import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Wallet } from './wallet.entity';

@Injectable()
export class WalletService {
  constructor(
    @InjectRepository(Wallet)
    private walletRepository: Repository<Wallet>,
  ) {}

  async findAll(): Promise<Wallet[]> {
    return this.walletRepository.find();
  }

  async findOne(id: string): Promise<Wallet> {
    return this.walletRepository.findOne({ where: { id } });
  }

  async create(address: string, label?: string): Promise<Wallet> {
    const wallet = this.walletRepository.create({ address, label });
    return this.walletRepository.save(wallet);
  }

  async updateBalance(id: string, balance: number): Promise<Wallet> {
    await this.walletRepository.update(id, { balance });
    return this.findOne(id);
  }
}