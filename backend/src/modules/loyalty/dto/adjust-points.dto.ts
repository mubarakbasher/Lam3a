import { IsNotEmpty, IsNumber, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AdjustPointsDto {
  @ApiProperty({ description: 'Customer ID to adjust points for' })
  @IsUUID()
  customerId: string;

  @ApiProperty({ description: 'Points to adjust (positive to add, negative to deduct)' })
  @IsNumber()
  @IsNotEmpty()
  points: number;

  @ApiProperty({ description: 'Reason for adjustment' })
  @IsString()
  @IsNotEmpty()
  description: string;
}
