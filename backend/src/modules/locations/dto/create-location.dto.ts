import { IsBoolean, IsNotEmpty, IsNumber, IsObject, IsOptional, IsString, Max, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class OperatingHoursDayDto {
  @IsString() open: string;
  @IsString() close: string;
  @IsBoolean() isClosed: boolean;
}

export class CreateLocationDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  longitude?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ required: false, description: 'Map of day (mon,tue,...) to open/close/isClosed' })
  @IsOptional()
  @IsObject()
  operatingHours?: Record<string, { open: string; close: string; isClosed: boolean }>;

  @ApiProperty({ required: false, default: 10 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(1000)
  dailyCarCapacity?: number;
}
