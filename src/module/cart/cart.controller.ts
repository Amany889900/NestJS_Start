import { Body, Controller, Delete, Get, Param, ParseFilePipe, Patch, Post, Put, Query, UploadedFile, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { Auth, User } from 'src/common/decorators';
import { TokenTypeEnum, UserRole } from 'src/common';
import type { HProductDocument, HUserDocument } from 'src/DB';
import { FileFieldsInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { multerCloud } from 'src/utils/multer';
import { fileValidation } from './../../utils/multer/multer.fileValidation';
import { Types } from 'mongoose';
import { CreateCartDto, paramDto, updateQuantityDto } from './cart.dto';
import { CartModel } from './../../DB/models/cart.model';
import { CartService } from './cart.service';




@Controller('cart')
export class CartController {
    constructor(private readonly cartService: CartService){}
    
    @Auth({
        role:[UserRole.ADMIN,UserRole.USER],
        typeToken:TokenTypeEnum.access
    })

    @Post()
    async createCart(@Body() cartDto:CreateCartDto,@User() user:HUserDocument){
        const cart = await this.cartService.createCart(cartDto,user)
        return {message:"done",cart};
    }


    @Auth({
        role:[UserRole.ADMIN,UserRole.USER],
        typeToken:TokenTypeEnum.access
    })

    @Delete(":id")
    async removeProductFromCart(@Param() param:paramDto,@User() user:HUserDocument){
        const cart = await this.cartService.removeProductFromCart(param.id,user)
        return {message:"done",cart};
    }

    @Auth({
        role:[UserRole.ADMIN,UserRole.USER],
        typeToken:TokenTypeEnum.access
    })

    @Patch(":id")
    async updateProductQuantityInCart(@Param() param:paramDto,@Body() cartDto:updateQuantityDto,@User() user:HUserDocument){
        return await this.cartService.updateProductQuantityInCart(cartDto,param.id,user)
    }
    
}
