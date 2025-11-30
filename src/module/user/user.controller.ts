import { Body, Controller, Get, Patch, Post, Request, SetMetadata, UseGuards } from "@nestjs/common";
import { UserService } from "./user.service";

import { ZodValidationPipe } from "src/common/pipes";
import { addUserSchema } from "./user.validation";
import { confirmEmailDto, loginDto, reSendOtpDto, signUpDto } from "./dto/user.dto";
import type { UserWithRequest } from "src/common/interfaces";
import { AuthenticationGuard } from "src/common/guards";
import { TokenTypeEnum, UserRole } from "src/common";
import { Auth, Role, Token, User } from "src/common/decorators";
import { AuthorizationGuard } from "src/common/guards/authorization.guard";
import type { HUserDocument } from "src/DB";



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



}