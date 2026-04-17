import { Controller, Get, Post, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { LocationsService } from './locations.service';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User, UserRole } from '../users/user.entity';

@ApiTags('Locations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('locations')
export class LocationsController {
  constructor(private readonly locationsService: LocationsService) {}

  @Post()
  @Roles(UserRole.OWNER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Create a new location' })
  create(@Body() dto: CreateLocationDto, @CurrentUser() user: User) {
    return this.locationsService.create(user.tenantId!, dto);
  }

  @Get()
  @Roles(UserRole.OWNER, UserRole.MANAGER, UserRole.STAFF, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'List all locations for tenant' })
  findAll(@CurrentUser() user: User) {
    return this.locationsService.findByTenant(user.tenantId!);
  }

  @Get(':id')
  @Roles(UserRole.OWNER, UserRole.MANAGER, UserRole.STAFF, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Get location by ID' })
  findOne(@Param('id') id: string, @CurrentUser() user: User) {
    return this.locationsService.findById(id, user.role === UserRole.SAAS_ADMIN ? undefined : user.tenantId!);
  }

  @Patch(':id')
  @Roles(UserRole.OWNER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Update a location' })
  update(@Param('id') id: string, @Body() dto: UpdateLocationDto, @CurrentUser() user: User) {
    return this.locationsService.update(id, user.tenantId!, dto);
  }

  @Patch(':id/deactivate')
  @Roles(UserRole.OWNER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Deactivate a location' })
  deactivate(@Param('id') id: string, @CurrentUser() user: User) {
    return this.locationsService.deactivate(id, user.tenantId!);
  }

  @Patch(':id/activate')
  @Roles(UserRole.OWNER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Activate a location' })
  activate(@Param('id') id: string, @CurrentUser() user: User) {
    return this.locationsService.activate(id, user.tenantId!);
  }
}
