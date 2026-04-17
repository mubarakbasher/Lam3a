import { IsBoolean, IsNumber, IsOptional, IsUUID, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateLocationServiceDto {
  @ApiProperty()
  @IsUUID()
  washServiceId: string;

  @ApiProperty()
  @IsUUID()
  locationId: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  priceOverride?: number;

  @ApiProperty({ required: false, default: true })
  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;
}
