import { Body, Controller, Delete, Get, Param, ParseFilePipe, Patch, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { Auth, User } from 'src/common/decorators';
import { TokenTypeEnum, UserRole } from 'src/common';
import type { HUserDocument } from 'src/DB';
import { FileInterceptor } from '@nestjs/platform-express';
import { multerCloud } from 'src/utils/multer';
import { fileValidation } from './../../utils/multer/multer.fileValidation';
import { Types } from 'mongoose';
import { CreateCouponDto } from './coupon.dto';
import { CouponService } from './coupon.service';




@Controller('coupon')
export class CouponController {
    constructor(private readonly couponService: CouponService){}
    
    @Auth({
        role:[UserRole.ADMIN],
        typeToken:TokenTypeEnum.access
    })
    @Post()
    async createBrand(@Body() couponDto:CreateCouponDto,@User() user:HUserDocument){
        const coupon = await this.couponService.createCoupon(couponDto,user)
        return {message:"done", coupon};
    }

    
   
}
