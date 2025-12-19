
import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength, MinLength, Validate } from "class-validator";
import {PartialType} from "@nestjs/mapped-types";
import { AtLeastOne, IdsMongo } from "src/common/decorators";
import { Types } from "mongoose";
import { Type } from "class-transformer";


export class CreateCategoryDto{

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

    @Validate(IdsMongo)
    @IsOptional()
    brands:Types.ObjectId[]
}


@AtLeastOne(["name","slogan"])
export class updateCategoryDto extends PartialType(CreateCategoryDto) {

 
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