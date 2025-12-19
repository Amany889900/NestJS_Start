import { Module } from '@nestjs/common';
import { TokenService } from 'src/common';
import { JwtService } from '@nestjs/jwt';
import { BrandModel, CategoryModel, ProductModel, ProductRepo, UserModel, UserRepo } from 'src/DB';
import { BrandRepo } from 'src/DB/repositories/brand.repo';
import { S3Service } from 'src/common/service/s3.service';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';
import { BrandService } from '../brand/brand.service';
import { CategoryRepo } from 'src/DB/repositories/category.repo';

@Module({
  imports:[UserModel,BrandModel,ProductModel,CategoryModel],
  controllers: [ProductController],
  providers: [BrandService,TokenService,JwtService,UserRepo,BrandRepo,S3Service,ProductRepo,ProductService,CategoryRepo]
})
export class ProductModule {}
