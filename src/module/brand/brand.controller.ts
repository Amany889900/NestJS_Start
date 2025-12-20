import { Body, Controller, Delete, Get, Param, ParseFilePipe, Patch, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { BrandService } from './brand.service';
import { CreateBrandDto, idDto, QueryDto, updateBrandDto } from './brand.dto';
import { Auth, User } from 'src/common/decorators';
import { TokenTypeEnum, UserRole } from 'src/common';
import type { HUserDocument } from 'src/DB';
import { FileInterceptor } from '@nestjs/platform-express';
import { multerCloud } from 'src/utils/multer';
import { fileValidation } from './../../utils/multer/multer.fileValidation';
import { Types } from 'mongoose';




@Controller('brands')
export class BrandController {
    constructor(private readonly brandService: BrandService){}
    
    @Auth({
        role:[UserRole.ADMIN],
        typeToken:TokenTypeEnum.access
    })

    @UseInterceptors(FileInterceptor("attachment",multerCloud({fileTypes:fileValidation.image})))
    @Post()
    async createBrand(@Body() brandDto:CreateBrandDto,@User() user:HUserDocument, @UploadedFile(ParseFilePipe) file:Express.Multer.File){
        const brand = await this.brandService.createBrand(brandDto,user,file)
        return {message:"done", brand};
    }

    
    @Auth({
        role:[UserRole.ADMIN],
        typeToken:TokenTypeEnum.access
    })


    @Patch("/update/:id")
    async updateBrand(@Param() params: idDto, @Body() brandDto:updateBrandDto,@User() user:HUserDocument){
        const brand = await this.brandService.updateBrand(params.id,brandDto,user)
        return {message:"done", brand};
    }





    @Auth({
        role:[UserRole.ADMIN],
        typeToken:TokenTypeEnum.access
    })

    @UseInterceptors(FileInterceptor("attachment",multerCloud({fileTypes:fileValidation.image})))
    @Patch("/updateImage/:id")
    async updateBrandImage(@Param() params: idDto,@User() user:HUserDocument, @UploadedFile(ParseFilePipe) file:Express.Multer.File){
        const brand = await this.brandService.updateBrandImage(params.id,file,user)
        return {message:"done", brand};
    }



    @Auth({
        role:[UserRole.ADMIN],
        typeToken:TokenTypeEnum.access
    })

    @Patch("/freeze/:id")
    async freezeBrand(@Param() params: idDto,@User() user:HUserDocument){
        const brand = await this.brandService.freezeBrand(params.id,user)
        return {message:"done", brand};
    }


      @Auth({
        role:[UserRole.ADMIN],
        typeToken:TokenTypeEnum.access
    })

    @Patch("/restore/:id")
    async restoreBrand(@Param() params: idDto,@User() user:HUserDocument){
        const brand = await this.brandService.restoreBrand(params.id,user)
        return {message:"done", brand};
    }

          @Auth({
        role:[UserRole.ADMIN],
        typeToken:TokenTypeEnum.access
    })

    @Delete(":id")
    async deleteBrand(@Param() params: idDto){
        const brand = await this.brandService.deleteBrand(params.id)
        return {message:"done", brand};
    }



    @Get()
    async getAllBrands(@Query() query:QueryDto){
        // const {currentPage, countDocuments,numOfPages,docs} = await this.brandService.getAllBrands(query)
        // return {message:"done", currentPage, countDocuments,numOfPages,docs};
        const brands = await this.brandService.getAllBrands(query);
        return {message:"done", brands};

    }
}
