import { BadRequestException, Body, Controller, Get, ParseFilePipe, Patch, Post, SetMetadata, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { UserService } from "./user.service";

import { ZodValidationPipe } from "src/common/pipes";
import { addUserSchema } from "./user.validation";
import { confirmEmailDto, loginDto, reSendOtpDto, signUpDto } from "./dto/user.dto";
import type { UserWithRequest } from "src/common/interfaces";
import { AuthenticationGuard } from "src/common/guards";
import { StorageEnum, TokenTypeEnum, UserRole } from "src/common";
import { Auth, Role, Token, User } from "src/common/decorators";
import { AuthorizationGuard } from "src/common/guards/authorization.guard";
import type { HUserDocument } from "src/DB";
import { FileInterceptor } from '@nestjs/platform-express';
import { MulterModule } from "@nestjs/platform-express";
import multer, { DiskStorageOptions } from "multer";
import { Request } from "express";
import { fileValidation, multerCloud, multerLocal } from "src/utils/multer";
import { tokenType } from './../../common/middleware/authentication.middleware';



@Controller("users")
export class UserController {
    constructor(private readonly userService: UserService) {}
    
  

    @Post("signup")
    signUp(@Body(new ZodValidationPipe(addUserSchema)) body:signUpDto):any{
        return this.userService.signUp(body);
    }

    @Post("reSendOtp")
    reSendOtp(@Body() body:reSendOtpDto):any{
        return this.userService.reSendOtp(body);
    }

    @Patch("confirmEmail")
    confirmEmail(@Body() body:confirmEmailDto):any{
        return this.userService.confirmEmail(body);
    }

    @Post("login")
    login(@Body() body:loginDto):any{
        return this.userService.login(body);
    }
    
    @Auth()
    @Get("profile")
    profile(@User() user:HUserDocument){
        return {message:"profile",user};
    }

@Auth({
    role:[UserRole.USER],
    typeToken: TokenTypeEnum.access
})
@Post('upload')
@UseInterceptors(FileInterceptor('attachment',multerCloud({fileTypes:fileValidation.image,storeType:StorageEnum.cloud})))
async uploadFile(@UploadedFile(ParseFilePipe) file: Express.Multer.File, @User() user:HUserDocument) {
 const url = await this.userService.uploadFile(file,user)

 return {message:"done", url}
}




}