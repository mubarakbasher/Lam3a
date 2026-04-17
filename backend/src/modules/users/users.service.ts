import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole, UserStatus } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findById(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByTenant(tenantId: string): Promise<User[]> {
    return this.userRepository.find({ where: { tenantId } });
  }

  async findAll(): Promise<User[]> {
    return this.userRepository.find();
  }

  async updateStatus(id: string, status: UserStatus): Promise<User> {
    const user = await this.findById(id);
    user.status = status;
    return this.userRepository.save(user);
  }

  async updateProfile(id: string, updates: Partial<Pick<User, 'firstName' | 'lastName' | 'phone' | 'profilePhotoUrl'>>): Promise<User> {
    const user = await this.findById(id);
    Object.assign(user, updates);
    return this.userRepository.save(user);
  }

  async canAccessTenant(user: User, tenantId: string): Promise<boolean> {
    if (user.role === UserRole.SAAS_ADMIN) return true;
    return user.tenantId === tenantId;
  }

  assertTenantAccess(user: User, tenantId: string): void {
    if (user.role !== UserRole.SAAS_ADMIN && user.tenantId !== tenantId) {
      throw new ForbiddenException('Access denied to this tenant');
    }
  }
}
