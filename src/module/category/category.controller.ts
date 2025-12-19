import { Body, Controller, Delete, Get, Param, ParseFilePipe, Patch, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { idDto, QueryDto} from './category.dto';
import { Auth, User } from 'src/common/decorators';
import { TokenTypeEnum, UserRole } from 'src/common';
import type { HUserDocument } from 'src/DB';
import { FileInterceptor } from '@nestjs/platform-express';
import { multerCloud } from 'src/utils/multer';
import { fileValidation } from '../../utils/multer/multer.fileValidation';
import { Types } from 'mongoose';
import { CreateCategoryDto, updateCategoryDto } from './category.dto';
import { CategoryService } from './category.service';




@Controller('categories')
export class CategoryController {
    constructor(private readonly categoryService: CategoryService){}
    
    @Auth({
        role:[UserRole.ADMIN],
        typeToken:TokenTypeEnum.access
    })

    @UseInterceptors(FileInterceptor("attachment",multerCloud({fileTypes:fileValidation.image})))
    @Post()
    async createCategory(@Body() categoryDto:CreateCategoryDto,@User() user:HUserDocument, @UploadedFile(ParseFilePipe) file:Express.Multer.File){
        const category = await this.categoryService.createCategory(categoryDto,user,file)
        return {message:"done", category};
    }

    
    @Auth({
        role:[UserRole.ADMIN],
        typeToken:TokenTypeEnum.access
    })


    @Patch("/update/:id")
    async updateCategory(@Param() params: idDto, @Body() categoryDto:updateCategoryDto,@User() user:HUserDocument){
        const category = await this.categoryService.updateCategory(params.id,categoryDto,user)
        return {message:"done", category};
    }





    @Auth({
        role:[UserRole.ADMIN],
        typeToken:TokenTypeEnum.access
    })

    @UseInterceptors(FileInterceptor("attachment",multerCloud({fileTypes:fileValidation.image})))
    @Patch("/updateImage/:id")
    async updateBrandImage(@Param() params: idDto,@User() user:HUserDocument, @UploadedFile(ParseFilePipe) file:Express.Multer.File){
        const category = await this.categoryService.updateCategoryImage(params.id,file,user)
        return {message:"done", category};
    }



    @Auth({
        role:[UserRole.ADMIN],
        typeToken:TokenTypeEnum.access
    })

    @Patch("/freeze/:id")
    async freezeBrand(@Param() params: idDto,@User() user:HUserDocument){
        const category = await this.categoryService.freezeCategory(params.id,user)
        return {message:"done", category};
    }


      @Auth({
        role:[UserRole.ADMIN],
        typeToken:TokenTypeEnum.access
    })

    @Patch("/restore/:id")
    async restoreBrand(@Param() params: idDto,@User() user:HUserDocument){
        const category = await this.categoryService.restoreCategory(params.id,user)
        return {message:"done", category};
    }

        @Auth({
        role:[UserRole.ADMIN],
        typeToken:TokenTypeEnum.access
    })

    @Delete(":id")
    async deleteCategory(@Param() params: idDto){
        const category = await this.categoryService.deleteCategory(params.id)
        return {message:"done", category};
    }



    @Get()
    async getAllCategories(@Query() query:QueryDto){
        const {currentPage, countDocuments,numOfPages,docs} = await this.categoryService.getAllCategories(query)
        return {message:"done", currentPage, countDocuments,numOfPages,docs};
    }
}
