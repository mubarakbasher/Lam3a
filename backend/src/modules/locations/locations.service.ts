import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Location } from './location.entity';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';

@Injectable()
export class LocationsService {
  constructor(
    @InjectRepository(Location)
    private readonly locationRepository: Repository<Location>,
  ) {}

  async create(tenantId: string, dto: CreateLocationDto): Promise<Location> {
    const location = this.locationRepository.create({ ...dto, tenantId });
    return this.locationRepository.save(location);
  }

  async findByTenant(tenantId: string): Promise<Location[]> {
    return this.locationRepository.find({
      where: { tenantId },
      order: { createdAt: 'ASC' },
    });
  }

  async findById(id: string, tenantId?: string): Promise<Location> {
    const location = await this.locationRepository.findOne({ where: { id } });
    if (!location) throw new NotFoundException('Location not found');
    if (tenantId && location.tenantId !== tenantId) throw new ForbiddenException('Access denied');
    return location;
  }

  async update(id: string, tenantId: string, dto: UpdateLocationDto): Promise<Location> {
    const location = await this.findById(id, tenantId);
    Object.assign(location, dto);
    return this.locationRepository.save(location);
  }

  async deactivate(id: string, tenantId: string): Promise<Location> {
    const location = await this.findById(id, tenantId);
    location.isActive = false;
    return this.locationRepository.save(location);
  }

  async activate(id: string, tenantId: string): Promise<Location> {
    const location = await this.findById(id, tenantId);
    location.isActive = true;
    return this.locationRepository.save(location);
  }
}
