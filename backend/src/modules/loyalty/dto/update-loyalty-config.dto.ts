import { IsBoolean, IsNumber, IsObject, IsOptional, Min, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class TierThresholdsDto {
  @IsNumber() @Min(1) silver: number;
  @IsNumber() @Min(1) gold: number;
  @IsNumber() @Min(1) platinum: number;
}

export class RedemptionRulesDto {
  @IsNumber() @Min(1) pointsPerCurrencyDiscount: number;
  @IsNumber() @Min(1) maxRedemptionPercentage: number;
  @IsNumber() @Min(0) minimumPointsToRedeem: number;
}

export class UpdateLoyaltyConfigDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;

  @ApiProperty({ required: false, description: 'Points earned per currency unit spent' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  pointsPerCurrencyUnit?: number;

  @ApiProperty({ required: false, description: 'Override points per wash service { washServiceId: points }' })
  @IsOptional()
  @IsObject()
  pointsPerWashTypeOverrides?: Record<string, number>;

  @ApiProperty({ required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => TierThresholdsDto)
  tierThresholds?: TierThresholdsDto;

  @ApiProperty({ required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => RedemptionRulesDto)
  redemptionRules?: RedemptionRulesDto;
}
