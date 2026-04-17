import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { TenantsService } from './tenants.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../users/user.entity';
import { User } from '../users/user.entity';
import { TenantStatus } from './tenant.entity';

@ApiTags('Tenants')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Post()
  @Roles(UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: '[Admin] Create a new tenant' })
  create(@Body() dto: CreateTenantDto) {
    return this.tenantsService.create(dto);
  }

  @Get()
  @Roles(UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: '[Admin] List all tenants' })
  findAll() {
    return this.tenantsService.findAll();
  }

  @Get('me')
  @Roles(UserRole.OWNER, UserRole.MANAGER)
  @ApiOperation({ summary: 'Get own tenant details' })
  getMyTenant(@CurrentUser() user: User) {
    if (!user.tenantId) throw new Error('No tenant associated');
    return this.tenantsService.findById(user.tenantId);
  }

  @Get(':id')
  @Roles(UserRole.SAAS_ADMIN, UserRole.OWNER, UserRole.MANAGER)
  @ApiOperation({ summary: 'Get tenant by ID' })
  findOne(@Param('id') id: string, @CurrentUser() user: User) {
    if (user.role !== UserRole.SAAS_ADMIN && user.tenantId !== id) {
      throw new Error('Access denied');
    }
    return this.tenantsService.findById(id);
  }

  @Patch(':id')
  @Roles(UserRole.SAAS_ADMIN, UserRole.OWNER)
  @ApiOperation({ summary: 'Update tenant details' })
  update(@Param('id') id: string, @Body() dto: UpdateTenantDto, @CurrentUser() user: User) {
    if (user.role !== UserRole.SAAS_ADMIN && user.tenantId !== id) {
      throw new Error('Access denied');
    }
    return this.tenantsService.update(id, dto);
  }

  @Patch(':id/status')
  @Roles(UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: '[Admin] Update tenant status' })
  updateStatus(@Param('id') id: string, @Body('status') status: TenantStatus) {
    return this.tenantsService.updateStatus(id, status);
  }

  @Delete(':id')
  @Roles(UserRole.SAAS_ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '[Admin] Delete a tenant' })
  delete(@Param('id') id: string) {
    return this.tenantsService.delete(id);
  }
}
