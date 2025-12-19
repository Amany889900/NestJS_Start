
import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsString, Max, MaxLength, Min, MinLength } from "class-validator";
import {PartialType} from "@nestjs/mapped-types";
import { AtLeastOne } from "src/common/decorators";
import { Types } from "mongoose";
import { Type } from "class-transformer";


export class updateQuantityDto{

    @IsNumber()
    @IsNotEmpty()
    @Type(()=>Number)
    quantity:number

}


export class CreateCartDto extends updateQuantityDto{

    @IsMongoId()
    @IsNotEmpty()
    productId:Types.ObjectId
}



export class paramDto{
    @IsNotEmpty()
    @IsMongoId()
    id:Types.ObjectId
}

   




