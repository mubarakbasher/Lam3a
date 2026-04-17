import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { Location } from '../locations/location.entity';
import { WashService } from './wash-service.entity';

@Entity('location_services')
@Unique(['locationId', 'washServiceId'])
export class LocationService {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  locationId: string;

  @ManyToOne(() => Location, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'locationId' })
  location: Location;

  @Column()
  washServiceId: string;

  @ManyToOne(() => WashService, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'washServiceId' })
  washService: WashService;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  priceOverride: number; // overrides base price for this location

  @Column({ default: true })
  isEnabled: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
