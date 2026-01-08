import { Module } from '@nestjs/common';
import { LndService } from './lnd.service';
import { LightningController } from './lightning.controller';

@Module({
  controllers: [LightningController],
  providers: [LndService],
  exports: [LndService],
})
export class LndModule {}