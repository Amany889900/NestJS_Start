import { Type } from "class-transformer";
import { IsDate, IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength, Validate } from "class-validator";
import { CouponValidator } from "src/common/decorators";

export class CreateCouponDto {

  @IsString()
  @MinLength(3)
  @MaxLength(50)
  @IsNotEmpty()
  code: string;

  @IsNumber()
  @IsPositive()
  amount: number;

  @Type(() => Date)
  @IsDate()
  @IsNotEmpty()
  @Validate(CouponValidator) 
  fromDate: Date;

  @Type(() => Date)
  @IsDate()
  @IsNotEmpty()
  toDate: Date;
}



