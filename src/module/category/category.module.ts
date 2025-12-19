import { Module } from '@nestjs/common';

import { TokenService } from 'src/common';
import { JwtService } from '@nestjs/jwt';
import { BrandModel, CategoryModel, UserModel, UserRepo } from 'src/DB';
import { BrandRepo } from 'src/DB/repositories/brand.repo';
import { S3Service } from 'src/common/service/s3.service';
import { CategoryController } from './category.controller';
import { CategoryService } from './category.service';
import { CategoryRepo } from 'src/DB/repositories/category.repo';

@Module({
  imports:[UserModel,BrandModel,CategoryModel],
  controllers: [CategoryController],
  providers: [CategoryService,TokenService,JwtService,UserRepo,BrandRepo,S3Service,CategoryRepo]
})
export class CategoryModule {}
