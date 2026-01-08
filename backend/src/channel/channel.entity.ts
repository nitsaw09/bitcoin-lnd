import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('channels')
export class Channel {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  channelId: string;

  @Column()
  remotePubkey: string;

  @Column({ type: 'bigint' })
  capacity: number;

  @Column({ type: 'bigint' })
  localBalance: number;

  @Column({ type: 'bigint' })
  remoteBalance: number;

  @Column({ default: 'active' })
  status: string;

  @Column({ default: false })
  active: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}