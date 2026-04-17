import { Controller, Get, Put, Post, Patch, Delete, Param, Body, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { LoyaltyService } from './loyalty.service';
import { UpdateLoyaltyConfigDto } from './dto/update-loyalty-config.dto';
import { AdjustPointsDto } from './dto/adjust-points.dto';
import { CreateCampaignDto, UpdateCampaignDto } from './dto/create-campaign.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User, UserRole } from '../users/user.entity';

@ApiTags('Loyalty')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('loyalty')
export class LoyaltyController {
  constructor(private readonly loyaltyService: LoyaltyService) {}

  // ── Customer endpoints ──

  @Get('my')
  @Roles(UserRole.CUSTOMER)
  @ApiOperation({ summary: 'Get current customer loyalty info (points, tier, progress)' })
  getMyLoyalty(@CurrentUser() user: User) {
    return this.loyaltyService.getCustomerLoyalty(user.tenantId!, user.id);
  }

  @Get('my/transactions')
  @Roles(UserRole.CUSTOMER)
  @ApiOperation({ summary: 'Get loyalty transaction history' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getMyTransactions(
    @CurrentUser() user: User,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.loyaltyService.getTransactionHistory(
      user.id,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
    );
  }

  @Get('my/rewards')
  @Roles(UserRole.CUSTOMER)
  @ApiOperation({ summary: 'Get available rewards for current balance' })
  getMyRewards(@CurrentUser() user: User) {
    return this.loyaltyService.getAvailableRewards(user.tenantId!, user.id);
  }

  // ── Owner / Manager endpoints ──

  @Get('config')
  @Roles(UserRole.OWNER, UserRole.MANAGER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Get loyalty program configuration' })
  getConfig(@CurrentUser() user: User) {
    return this.loyaltyService.getOrCreateConfig(user.tenantId!);
  }

  @Put('config')
  @Roles(UserRole.OWNER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Update loyalty program configuration' })
  updateConfig(@CurrentUser() user: User, @Body() dto: UpdateLoyaltyConfigDto) {
    return this.loyaltyService.updateConfig(user.tenantId!, dto);
  }

  @Post('config/campaigns')
  @Roles(UserRole.OWNER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Add a promotional campaign' })
  addCampaign(@CurrentUser() user: User, @Body() dto: CreateCampaignDto) {
    return this.loyaltyService.addCampaign(user.tenantId!, dto);
  }

  @Patch('config/campaigns/:campaignId')
  @Roles(UserRole.OWNER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Update a promotional campaign' })
  updateCampaign(
    @CurrentUser() user: User,
    @Param('campaignId') campaignId: string,
    @Body() dto: UpdateCampaignDto,
  ) {
    return this.loyaltyService.updateCampaign(user.tenantId!, campaignId, dto);
  }

  @Delete('config/campaigns/:campaignId')
  @Roles(UserRole.OWNER, UserRole.SAAS_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a promotional campaign' })
  deleteCampaign(@CurrentUser() user: User, @Param('campaignId') campaignId: string) {
    return this.loyaltyService.deleteCampaign(user.tenantId!, campaignId);
  }

  @Post('adjust')
  @Roles(UserRole.OWNER, UserRole.MANAGER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'Manually adjust customer loyalty points' })
  adjustPoints(@CurrentUser() user: User, @Body() dto: AdjustPointsDto) {
    return this.loyaltyService.adjustPoints(user.tenantId!, dto);
  }

  @Get('customers')
  @Roles(UserRole.OWNER, UserRole.MANAGER, UserRole.SAAS_ADMIN)
  @ApiOperation({ summary: 'List all customers with loyalty data' })
  getCustomers(@CurrentUser() user: User) {
    return this.loyaltyService.getCustomersWithLoyalty(user.tenantId!);
  }
}
