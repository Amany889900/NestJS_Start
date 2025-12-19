import { Module } from '@nestjs/common';
import { TokenService } from 'src/common';
import { JwtService } from '@nestjs/jwt';
import { BrandModel, CouponModel, CouponRepo, UserModel, UserRepo } from 'src/DB';
import { BrandRepo } from 'src/DB/repositories/brand.repo';
import { S3Service } from 'src/common/service/s3.service';
import { CouponController } from './coupon.controller';
import { BrandService } from '../brand/brand.service';
import { CouponService } from './coupon.service';

@Module({
  imports:[UserModel,BrandModel,CouponModel],
  controllers: [CouponController],
  providers: [BrandService,TokenService,JwtService,UserRepo,BrandRepo,S3Service,CouponService,CouponRepo]
})
export class CouponModule {}
