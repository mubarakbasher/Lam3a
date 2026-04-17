import { Controller, Get, Post, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ServicesService } from './services.service';
import { CreateWashServiceDto } from './dto/create-wash-service.dto';
import { UpdateWashServiceDto } from './dto/update-wash-service.dto';
import { CreateLocationServiceDto } from './dto/create-location-service.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User, UserRole } from '../users/user.entity';

@ApiTags('Services')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  // Wash Services
  @Post('wash')
  @Roles(UserRole.OWNER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Create a new wash service type' })
  createWashService(@Body() dto: CreateWashServiceDto, @CurrentUser() user: User) {
    return this.servicesService.createWashService(user.tenantId!, dto);
  }

  @Get('wash')
  @Roles(UserRole.OWNER, UserRole.MANAGER, UserRole.STAFF, UserRole.CUSTOMER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'List all wash services for tenant' })
  findWashServices(@CurrentUser() user: User) {
    return this.servicesService.findWashServicesByTenant(user.tenantId!);
  }

  @Get('wash/:id')
  @Roles(UserRole.OWNER, UserRole.MANAGER, UserRole.STAFF, UserRole.CUSTOMER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Get wash service by ID' })
  findWashService(@Param('id') id: string, @CurrentUser() user: User) {
    return this.servicesService.findWashServiceById(id, user.tenantId ?? undefined);
  }

  @Patch('wash/:id')
  @Roles(UserRole.OWNER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Update a wash service' })
  updateWashService(@Param('id') id: string, @Body() dto: UpdateWashServiceDto, @CurrentUser() user: User) {
    return this.servicesService.updateWashService(id, user.tenantId!, dto);
  }

  @Patch('wash/:id/toggle')
  @Roles(UserRole.OWNER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Enable or disable a wash service' })
  toggleWashService(@Param('id') id: string, @Body('isActive') isActive: boolean, @CurrentUser() user: User) {
    return this.servicesService.toggleWashService(id, user.tenantId!, isActive);
  }

  // Location Services
  @Post('location-service')
  @Roles(UserRole.OWNER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Assign/update a wash service for a specific location' })
  assignToLocation(@Body() dto: CreateLocationServiceDto, @CurrentUser() user: User) {
    return this.servicesService.assignServiceToLocation(user.tenantId!, dto);
  }

  @Get('location/:locationId')
  @Roles(UserRole.OWNER, UserRole.MANAGER, UserRole.STAFF, UserRole.CUSTOMER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Get enabled services for a specific location' })
  findByLocation(@Param('locationId') locationId: string) {
    return this.servicesService.findServicesByLocation(locationId);
  }

  @Patch('location/:locationId/wash/:washServiceId/toggle')
  @Roles(UserRole.OWNER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Toggle a service on/off for a location' })
  toggleLocationService(
    @Param('locationId') locationId: string,
    @Param('washServiceId') washServiceId: string,
    @Body('isEnabled') isEnabled: boolean,
  ) {
    return this.servicesService.toggleLocationService(locationId, washServiceId, isEnabled);
  }
}
