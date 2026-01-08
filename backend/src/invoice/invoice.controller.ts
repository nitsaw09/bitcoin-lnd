import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { InvoiceService } from './invoice.service';

@Controller('invoices')
export class InvoiceController {
  constructor(private readonly invoiceService: InvoiceService) {}

  @Get()
  findAll() {
    return this.invoiceService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.invoiceService.findOne(id);
  }

  @Post()
  create(@Body() createInvoiceDto: {
    amount: number;
    description?: string;
  }) {
    return this.invoiceService.create(createInvoiceDto);
  }

  @Post('pay')
  payInvoice(@Body() payInvoiceDto: {
    paymentRequest: string;
  }) {
    return this.invoiceService.payInvoice(payInvoiceDto.paymentRequest);
  }
}