import { Body, Controller, Delete, Get, Param, ParseFilePipe, Patch, Post, Put, Query, UploadedFile, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { Auth, User } from 'src/common/decorators';
import { TokenTypeEnum, UserRole } from 'src/common';
import type { HProductDocument, HUserDocument } from 'src/DB';
import { FileFieldsInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { multerCloud } from 'src/utils/multer';
import { fileValidation } from './../../utils/multer/multer.fileValidation';
import { Types } from 'mongoose';
import { ProductService } from './product.service';
import { CreateProductDto, paramDto, UpdateProductDto } from './product.dto';




@Controller('products')
export class ProductController {
    constructor(private readonly productService: ProductService){}
    
    @Auth({
        role:[UserRole.ADMIN],
        typeToken:TokenTypeEnum.access
    })

    @UseInterceptors(FileFieldsInterceptor([
        {name:"mainImage",maxCount:1},
        {name:"subImages",maxCount:5}
    ],multerCloud({fileTypes:fileValidation.image})))
    @Post()
    async createProduct(@Body() productDto:CreateProductDto,@User() user:HUserDocument, @UploadedFiles(ParseFilePipe) files:{mainImage: Express.Multer.File[], subImages: Express.Multer.File[]}){
        const product = await this.productService.createProduct(productDto,user,files)
        return {message:"done", product};
    }




     @Auth({
        role:[UserRole.ADMIN],
        typeToken:TokenTypeEnum.access
    })


    @Put(":id")
    async updateProduct(@Param() param: paramDto,@Body() productDto:UpdateProductDto,@User() user:HUserDocument){
        
        const product = await this.productService.updateProduct(productDto,user,param.id)
        return {message:"done", product};
    }


    @Auth({
        role:[UserRole.ADMIN],
        typeToken:TokenTypeEnum.access
    })

    @Post("wishList/:id")
    async AddToWishList(
        @Param() param:paramDto,
        @User() user: HUserDocument
    ){
        const userExist = await this.productService.addToWishList(param.id,user);
        return {message:"done", user:userExist}
    }

    
    
}
