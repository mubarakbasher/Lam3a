import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServicesController } from './services.controller';
import { ServicesService } from './services.service';
import { WashService } from './wash-service.entity';
import { LocationService } from './location-service.entity';

@Module({
  imports: [TypeOrmModule.forFeature([WashService, LocationService])],
  controllers: [ServicesController],
  providers: [ServicesService],
  exports: [ServicesService],
})
export class ServicesModule {}
