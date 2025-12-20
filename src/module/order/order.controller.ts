import { Body, Controller, Delete, Get, Param, ParseFilePipe, Patch, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { Auth, User } from 'src/common/decorators';
import { TokenTypeEnum, UserRole } from 'src/common';
import type { HUserDocument} from 'src/DB';
import { FileInterceptor } from '@nestjs/platform-express';
import { multerCloud } from 'src/utils/multer';
import { fileValidation } from './../../utils/multer/multer.fileValidation';
import { Types } from 'mongoose';
import { OrderService } from './order.service';
import { CreateOrderDto, paramDto } from './order.dto';





@Controller('order')
export class OrderController {
    constructor(private readonly orderService: OrderService){}


    @Auth({
        role:[UserRole.ADMIN,UserRole.USER],
        typeToken:TokenTypeEnum.access
    })
    @Post()
    async createOrder(@Body() createOrderDto:CreateOrderDto, @User() user:HUserDocument){
        return this.orderService.createOrder(createOrderDto,user);
    }




    @Auth({
        role:[UserRole.ADMIN,UserRole.USER],
        typeToken:TokenTypeEnum.access
    })
    @Post("/stripe/:id")
    async paymentWithStripe(@Param() params:paramDto, @User() user:HUserDocument){
        return this.orderService.paymentWithStripe(params.id,user);
    }



    // @Auth({
    //     role:[UserRole.ADMIN,UserRole.USER],
    //     typeToken:TokenTypeEnum.access
    // })
    @Post("/webhook")
    async webhook(@Body() body:any){
       return this.orderService.webhook(body);
    }


    @Auth({
        role:[UserRole.ADMIN],
        typeToken:TokenTypeEnum.access
    })
    @Patch("/:id")
    async refundedOrder(@Param() params:paramDto, @User() user:HUserDocument){
        return this.orderService.refundedOrder(params.id,user);
    }
}
