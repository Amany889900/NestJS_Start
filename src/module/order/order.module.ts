import { Module } from '@nestjs/common';
import { TokenService } from 'src/common';
import { JwtService } from '@nestjs/jwt';
import { BrandModel, CartModel, CartRepo, CategoryModel, CouponModel, CouponRepo, OrderModel, OrderRepo, ProductModel, ProductRepo, UserModel, UserRepo } from 'src/DB';
import { BrandRepo } from 'src/DB/repositories/brand.repo';
import { S3Service } from 'src/common/service/s3.service';

import { BrandService } from '../brand/brand.service';

import { OrderController } from './order.controller';
import { CouponService } from '../coupon/coupon.service';
import { OrderService } from './order.service';
import { ProductService } from '../product/product.service';
import { CategoryRepo } from 'src/DB/repositories/category.repo';
import { StripeService } from 'src/common/service/stripe.service';

@Module({
  imports:[UserModel,BrandModel,CouponModel,OrderModel,ProductModel,CartModel,CategoryModel],
  controllers: [OrderController],
  providers: [BrandService,TokenService,JwtService,UserRepo,BrandRepo,S3Service,CouponService,CouponRepo,OrderService,OrderRepo,ProductService,ProductRepo,CartRepo,CategoryRepo,StripeService]
})
export class OrderModule {}
