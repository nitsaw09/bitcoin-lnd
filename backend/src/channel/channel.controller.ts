import { Controller, Get, Post, Body, Param, Put } from '@nestjs/common';
import { ChannelService } from './channel.service';

@Controller('channels')
export class ChannelController {
  constructor(private readonly channelService: ChannelService) {}

  @Get()
  findAll() {
    return this.channelService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.channelService.findOne(id);
  }

  @Post('open')
  openChannel(@Body() openChannelDto: {
    nodePubkey: string;
    localFundingAmount: number;
  }) {
    return this.channelService.openChannel(
      openChannelDto.nodePubkey,
      openChannelDto.localFundingAmount
    );
  }

  @Put(':id/close')
  closeChannel(@Param('id') id: string) {
    return this.channelService.closeChannel(id);
  }
}