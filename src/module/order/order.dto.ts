import { Type } from "class-transformer";
import { IsDate, IsEnum, IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MaxLength, MinLength, Validate } from "class-validator";
import { Types } from "mongoose";
import { PaymentMethodEnum } from "src/common";
import { CouponValidator } from "src/common/decorators";

export class CreateOrderDto {

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsNotEmpty()
  address: string;
  
  @IsEnum(PaymentMethodEnum)
  paymentMethod:PaymentMethodEnum
  
  @IsString()
  @IsOptional()
  couponCode?:string

}

export class paramDto{
  @IsString()
  @IsNotEmpty()
  @IsMongoId()
  id:Types.ObjectId
}



