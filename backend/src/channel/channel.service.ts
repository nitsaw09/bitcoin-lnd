import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Channel } from './channel.entity';
import { LndService } from '../lnd/lnd.service';

@Injectable()
export class ChannelService {
  constructor(
    @InjectRepository(Channel)
    private channelRepository: Repository<Channel>,
    private lndService: LndService,
  ) {}

  async findAll(): Promise<Channel[]> {
    // Get real channels from LND
    const lndChannels = await this.lndService.listChannels();
    
    // Sync with database
    for (const lndChannel of lndChannels.channels || []) {
      await this.syncChannel(lndChannel);
    }
    
    return this.channelRepository.find();
  }

  async findOne(id: string): Promise<Channel> {
    return this.channelRepository.findOne({ where: { id } });
  }

  async openChannel(nodePubkey: string, localFundingAmount: number): Promise<any> {
    // Open real channel via LND
    const result = await this.lndService.openChannel(nodePubkey, localFundingAmount);
    
    // Store in database
    const channel = this.channelRepository.create({
      channelId: result.funding_txid_str,
      remotePubkey: nodePubkey,
      capacity: localFundingAmount,
      localBalance: localFundingAmount,
      remoteBalance: 0,
      status: 'pending',
      active: false,
    });
    
    return this.channelRepository.save(channel);
  }

  async closeChannel(id: string): Promise<any> {
    const channel = await this.findOne(id);
    if (!channel) throw new Error('Channel not found');
    
    // Close real channel via LND
    const result = await this.lndService.closeChannel(channel.channelId);
    
    // Update database
    await this.channelRepository.update(id, { status: 'closed', active: false });
    
    return { ...channel, status: 'closed', active: false };
  }

  private async syncChannel(lndChannel: any): Promise<void> {
    const existing = await this.channelRepository.findOne({
      where: { channelId: lndChannel.chan_id }
    });
    
    if (!existing) {
      const channel = this.channelRepository.create({
        channelId: lndChannel.chan_id,
        remotePubkey: lndChannel.remote_pubkey,
        capacity: parseInt(lndChannel.capacity),
        localBalance: parseInt(lndChannel.local_balance),
        remoteBalance: parseInt(lndChannel.remote_balance),
        status: lndChannel.active ? 'active' : 'inactive',
        active: lndChannel.active,
      });
      await this.channelRepository.save(channel);
    } else {
      await this.channelRepository.update(existing.id, {
        localBalance: parseInt(lndChannel.local_balance),
        remoteBalance: parseInt(lndChannel.remote_balance),
        status: lndChannel.active ? 'active' : 'inactive',
        active: lndChannel.active,
      });
    }
  }
}