import { Module } from '@nestjs/common';
import { TokenService } from 'src/common';
import { JwtService } from '@nestjs/jwt';
import { BrandModel, CartModel, CategoryModel, OtpModel, ProductModel,UserModel} from 'src/DB';
import { BrandRepo } from 'src/DB/repositories/brand.repo';
import { S3Service } from 'src/common/service/s3.service';
import { BrandService } from '../brand/brand.service';
import { CategoryRepo } from 'src/DB/repositories/category.repo';
import { CartRepo } from 'src/DB/repositories/cart.repo';
import { ProductRepo } from 'src/DB/repositories/product.repo';
import { UserRepo } from 'src/DB/repositories/user.repo';
import { OtpRepo } from 'src/DB/repositories/otp.repo';
import { CartController } from './cart.controller';
import { ProductService } from '../product/product.service';
import { CartService } from './cart.service';
import { CategoryService } from '../category/category.service';
import { UserService } from '../user/user.service';
import { SocketGateway } from '../gateway/socket.gateway';

@Module({
  imports:[UserModel,BrandModel,ProductModel,CategoryModel,CartModel,OtpModel],
  controllers: [CartController],
  providers: [BrandService,TokenService,JwtService,UserRepo,BrandRepo,S3Service,ProductRepo,ProductService,CategoryRepo,CartService,CartRepo,CategoryService,UserService,OtpRepo,SocketGateway]
})
export class CartModule {}
