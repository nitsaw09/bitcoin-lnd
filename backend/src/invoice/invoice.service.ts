import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from './invoice.entity';
import { LndService } from '../lnd/lnd.service';

@Injectable()
export class InvoiceService {
  constructor(
    @InjectRepository(Invoice)
    private invoiceRepository: Repository<Invoice>,
    private lndService: LndService,
  ) {}

  async findAll(): Promise<Invoice[]> {
    // Get real invoices from LND
    const lndInvoices = await this.lndService.listInvoices();
    
    // Sync with database
    for (const lndInvoice of lndInvoices.invoices || []) {
      await this.syncInvoice(lndInvoice);
    }
    
    return this.invoiceRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Invoice> {
    return this.invoiceRepository.findOne({ where: { id } });
  }

  async create(invoiceData: {
    amount: number;
    description?: string;
  }): Promise<Invoice> {
    // Create real invoice via LND
    const lndInvoice = await this.lndService.createInvoice(
      invoiceData.amount,
      invoiceData.description
    );
    
    // Store in database
    const invoice = this.invoiceRepository.create({
      paymentRequest: lndInvoice.payment_request,
      amount: invoiceData.amount,
      description: invoiceData.description,
      paymentHash: lndInvoice.payment_hash,
      status: 'pending',
      expiresAt: new Date(Date.now() + 3600000), // 1 hour
    });
    
    return this.invoiceRepository.save(invoice);
  }

  async payInvoice(paymentRequest: string): Promise<any> {
    // Pay invoice via LND
    const result = await this.lndService.sendPayment(paymentRequest);
    
    if (result.payment_error) {
      throw new Error(`Payment failed: ${result.payment_error}`);
    }
    
    return {
      success: true,
      preimage: result.payment_preimage,
    };
  }

  private async syncInvoice(lndInvoice: any): Promise<void> {
    const existing = await this.invoiceRepository.findOne({
      where: { paymentHash: lndInvoice.r_hash.toString('hex') }
    });
    
    if (!existing) {
      const invoice = this.invoiceRepository.create({
        paymentRequest: lndInvoice.payment_request,
        amount: parseInt(lndInvoice.value),
        description: lndInvoice.memo,
        paymentHash: lndInvoice.r_hash.toString('hex'),
        status: lndInvoice.settled ? 'settled' : 'pending',
        settledAt: lndInvoice.settled ? new Date(parseInt(lndInvoice.settle_date) * 1000) : null,
        expiresAt: new Date(parseInt(lndInvoice.creation_date) * 1000 + parseInt(lndInvoice.expiry) * 1000),
      });
      await this.invoiceRepository.save(invoice);
    } else if (lndInvoice.settled && existing.status === 'pending') {
      await this.invoiceRepository.update(existing.id, {
        status: 'settled',
        settledAt: new Date(parseInt(lndInvoice.settle_date) * 1000),
      });
    }
  }
}