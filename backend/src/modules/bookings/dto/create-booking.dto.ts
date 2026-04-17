import { IsArray, IsBoolean, IsEnum, IsISO8601, IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, Min, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { PaymentMethod } from '../booking.entity';

export class SelectedAddOnDto {
  @IsString() @IsNotEmpty() id: string;
  @IsString() @IsNotEmpty() name: string;
  @IsNumber() @Min(0) price: number;
}

export class CreateBookingDto {
  @ApiProperty()
  @IsUUID()
  locationId: string;

  @ApiProperty()
  @IsUUID()
  washServiceId: string;

  @ApiProperty()
  @IsUUID()
  vehicleId: string;

  @ApiProperty({ description: 'ISO8601 datetime string' })
  @IsISO8601()
  scheduledAt: string;

  @ApiProperty({ required: false, enum: PaymentMethod })
  @IsOptional()
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;

  @ApiProperty({ required: false, type: [SelectedAddOnDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SelectedAddOnDto)
  selectedAddOns?: SelectedAddOnDto[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  isWalkIn?: boolean;

  @ApiProperty({ required: false, description: 'Points to redeem' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  loyaltyPointsToRedeem?: number;
}
