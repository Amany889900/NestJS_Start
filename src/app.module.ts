import { MiddlewareConsumer, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './module/user/user.module';
import { MongooseModule } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { ConfigModule } from '@nestjs/config';
import { S3Service } from './common/service/s3.service';
import { BrandModule } from './module/brand/brand.module';
import { CategoryModule } from './module/category/category.module';
import { ProductModule } from './module/product/product.module';
import { CartModule } from './module/cart/cart.module';
import { CouponModule } from './module/coupon/coupon.module';
import { OrderModule } from './module/order/order.module';
import { GatewayModule } from './module/gateway/gateway.module';
import { CacheModule } from '@nestjs/cache-manager';
@Module({
  imports: [UserModule,
    BrandModule,
    CategoryModule,
    ProductModule,
    CartModule,
    CouponModule,
    OrderModule,
    GatewayModule,
    CacheModule.register({
      isGlobal:true,
      ttl:5000
    }),
 ConfigModule.forRoot({envFilePath: 'config/.env', isGlobal: true}),
 MongooseModule.forRoot(process.env.MONGO_URL as string, {

onConnectionCreate: (connection: Connection) => {
    connection.on('connected', () => console.log(`Connected successfully to ${process.env.MONGO_URL}`));
    return connection;
  }}),
],
  controllers: [AppController],
  providers: [AppService,S3Service],
})
export class AppModule {

}
