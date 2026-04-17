import { IsArray, IsBoolean, IsISO8601, IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCampaignDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Points multiplier (e.g., 2 for double points)' })
  @IsNumber()
  @Min(1.1)
  multiplier: number;

  @ApiProperty({ description: 'Campaign start date (ISO8601)' })
  @IsISO8601()
  startDate: string;

  @ApiProperty({ description: 'Campaign end date (ISO8601)' })
  @IsISO8601()
  endDate: string;

  @ApiProperty({ required: false, description: 'Specific wash service IDs (null = all services)' })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  washServiceIds?: string[];

  @ApiProperty({ required: false, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateCampaignDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(1.1)
  multiplier?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsISO8601()
  startDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsISO8601()
  endDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  washServiceIds?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
