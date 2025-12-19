import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import type { HUserDocument} from 'src/DB';
import { BrandRepo } from 'src/DB/repositories/brand.repo';
import { CouponRepo } from 'src/DB/repositories/coupon.repo';
import { S3Service } from 'src/common/service/s3.service';
import { Types } from 'mongoose';
import { CreateCouponDto } from './coupon.dto';

@Injectable()
export class CouponService {
    constructor(
        private readonly couponRepo: CouponRepo,
        private readonly s3Service: S3Service

    ){}

    async createCoupon(
        couponDto:CreateCouponDto,
        user:HUserDocument,
    ){
       const {code,amount,fromDate,toDate} = couponDto;

       const couponExist = await this.couponRepo.findOne({code:code.toLowerCase()})

       if(couponExist){
         throw new ConflictException("coupon already exists")
       }

       const coupon = await this.couponRepo.create({
        code,
        amount,
        fromDate,
        toDate,
        createdBy:user._id
       })

       if(!coupon){
         throw new InternalServerErrorException("coupon not created")
       }
       return coupon
    }

   
}
