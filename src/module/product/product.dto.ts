
import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsString, Max, MaxLength, Min, MinLength } from "class-validator";
import {PartialType} from "@nestjs/mapped-types";
import { AtLeastOne } from "src/common/decorators";
import { Types } from "mongoose";
import { Type } from "class-transformer";


export class CreateProductDto{

    @IsString()
    @MinLength(3)
    @MaxLength(50)
    @IsNotEmpty()
    name:string

    @IsString()
    @MinLength(10)
    @MaxLength(1000000)
    @IsNotEmpty()
    description:string

   

    @IsNumber()
    @IsNotEmpty()
    @Type(()=>Number)
    price:number

    @IsNumber()
    @IsNotEmpty()
    @Min(1)
    @Max(100)
    @Type(()=>Number)
    discount:number


    @IsNumber()
    @IsNotEmpty()
    @Min(1)
    @Type(()=>Number)
    quantity:number


    @IsNumber()
    @IsNotEmpty()
    @Type(()=>Number)
    stock:number


    
    @IsMongoId()
    @IsNotEmpty()
    brand:Types.ObjectId

    @IsMongoId()
    @IsNotEmpty()
    category:Types.ObjectId
}

@AtLeastOne(['name','description','category','brand','price','discount','stock','quantity'])
export class UpdateProductDto extends PartialType(CreateProductDto){

}

export class paramDto{
    @IsNotEmpty()
    @IsMongoId()
    id:Types.ObjectId
}

   




