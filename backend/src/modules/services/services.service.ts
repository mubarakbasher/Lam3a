import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WashService } from './wash-service.entity';
import { LocationService } from './location-service.entity';
import { CreateWashServiceDto } from './dto/create-wash-service.dto';
import { UpdateWashServiceDto } from './dto/update-wash-service.dto';
import { CreateLocationServiceDto } from './dto/create-location-service.dto';

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(WashService)
    private readonly washServiceRepo: Repository<WashService>,
    @InjectRepository(LocationService)
    private readonly locationServiceRepo: Repository<LocationService>,
  ) {}

  // Wash Services
  async createWashService(tenantId: string, dto: CreateWashServiceDto): Promise<WashService> {
    const service = this.washServiceRepo.create({ ...dto, tenantId });
    return this.washServiceRepo.save(service);
  }

  async findWashServicesByTenant(tenantId: string): Promise<WashService[]> {
    return this.washServiceRepo.find({ where: { tenantId }, order: { createdAt: 'ASC' } });
  }

  async findWashServiceById(id: string, tenantId?: string): Promise<WashService> {
    const service = await this.washServiceRepo.findOne({ where: { id } });
    if (!service) throw new NotFoundException('Wash service not found');
    if (tenantId && service.tenantId !== tenantId) throw new ForbiddenException();
    return service;
  }

  async updateWashService(id: string, tenantId: string, dto: UpdateWashServiceDto): Promise<WashService> {
    const service = await this.findWashServiceById(id, tenantId);
    Object.assign(service, dto);
    return this.washServiceRepo.save(service);
  }

  async toggleWashService(id: string, tenantId: string, isActive: boolean): Promise<WashService> {
    const service = await this.findWashServiceById(id, tenantId);
    service.isActive = isActive;
    return this.washServiceRepo.save(service);
  }

  // Location Services (per-location pricing & availability)
  async assignServiceToLocation(tenantId: string, dto: CreateLocationServiceDto): Promise<LocationService> {
    const existing = await this.locationServiceRepo.findOne({
      where: { locationId: dto.locationId, washServiceId: dto.washServiceId },
    });
    if (existing) {
      Object.assign(existing, dto);
      return this.locationServiceRepo.save(existing);
    }
    const ls = this.locationServiceRepo.create(dto);
    return this.locationServiceRepo.save(ls);
  }

  async findServicesByLocation(locationId: string): Promise<LocationService[]> {
    return this.locationServiceRepo.find({
      where: { locationId, isEnabled: true },
      relations: ['washService'],
    });
  }

  async toggleLocationService(locationId: string, washServiceId: string, isEnabled: boolean): Promise<LocationService> {
    const ls = await this.locationServiceRepo.findOne({ where: { locationId, washServiceId } });
    if (!ls) throw new NotFoundException('Location service not found');
    ls.isEnabled = isEnabled;
    return this.locationServiceRepo.save(ls);
  }
}
