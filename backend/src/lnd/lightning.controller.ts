import { Controller, Get } from '@nestjs/common';
import { LndService } from '../lnd/lnd.service';

@Controller('lightning')
export class LightningController {
  constructor(private readonly lndService: LndService) {}

  @Get('info')
  getNodeInfo() {
    return this.lndService.getInfo();
  }

  @Get('wallet-balance')
  getWalletBalance() {
    return this.lndService.getWalletBalance();
  }

  @Get('channel-balance')
  getChannelBalance() {
    return this.lndService.getChannelBalance();
  }
}