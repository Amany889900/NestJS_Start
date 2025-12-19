import { Module } from '@nestjs/common';
import { BrandController } from './brand.controller';
import { BrandService } from './brand.service';
import { TokenService } from 'src/common';
import { JwtService } from '@nestjs/jwt';
import { BrandModel, UserModel, UserRepo } from 'src/DB';
import { BrandRepo } from 'src/DB/repositories/brand.repo';
import { S3Service } from 'src/common/service/s3.service';

@Module({
  imports:[UserModel,BrandModel],
  controllers: [BrandController],
  providers: [BrandService,TokenService,JwtService,UserRepo,BrandRepo,S3Service]
})
export class BrandModule {}
