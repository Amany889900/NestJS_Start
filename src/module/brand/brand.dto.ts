
import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength, MinLength } from "class-validator";
import {PartialType} from "@nestjs/mapped-types";
import { AtLeastOne } from "src/common/decorators";
import { Types } from "mongoose";
import { Type } from "class-transformer";


export class CreateBrandDto{

    @IsString()
    @MinLength(3)
    @MaxLength(50)
    @IsNotEmpty()
    name:string

    @IsString()
    @MinLength(3)
    @MaxLength(10)
    @IsNotEmpty()
    slogan:string
}


@AtLeastOne(["name","slogan"])
export class updateBrandDto extends PartialType(CreateBrandDto) {

 
}

export class idDto{
    @IsNotEmpty()
    @IsMongoId()
    id:Types.ObjectId
}

export class QueryDto{

    @IsOptional()
    @IsNumber()
    @Type(()=>Number)
    page?:number

    @IsOptional()
    @IsNumber()
    @Type(()=>Number)
    limit?:number

    @IsString()
    @IsOptional()
    search?:string
}