import { BadRequestException, Body, ConflictException, ForbiddenException, Injectable, Post } from "@nestjs/common";
import {confirmEmailDto, loginDto, reSendOtpDto, signUpDto } from "./dto/user.dto";
import { InjectModel } from "@nestjs/mongoose";
import { HUserDocument, User, UserRepo } from "src/DB";
import { Model, Types } from "mongoose";
import { OtpTypeEnum, UserGender, UserRole } from "src/common/enums";
import { emailTemplate, generateOTP, GenerateToken, sendEmail } from "src/common/service";
import { OtpRepo } from './../../DB/repositories/otp.repo';
import { Compare } from "src/common/hash/CompareHash";
import { TokenService } from "src/common/service/token.service";
import { S3Service } from "src/common/service/s3.service";


@Injectable()
export class UserService {
    constructor(private readonly userRepo:UserRepo,
        private readonly otpRepo:OtpRepo,
        private tokenService:TokenService,
        private readonly s3Service: S3Service
    ) {}

    private async sendOtp(userId:Types.ObjectId){
        const otp = await generateOTP() as unknown as string;
        // await sendEmail({
        //     to:user.email,
        //     subject:"confirm email",
        //     html:emailTemplate(otp,"Email Confirmation")
        // });
        await this.otpRepo.create({
            code:otp,
            type:OtpTypeEnum.CONFIRM_EMAIL,
            createdBy: userId,
            expireAt:new Date(Date.now() + 60*1000) //1 minute
        });
    }

    async signUp(body:signUpDto){
        const {email,password,age,fName,lName, userName, gender} = body;
        const userExist = await this.userRepo.findOne({email});
        if(userExist){
            throw new ConflictException("User already exists");
        }
        const user = await this.userRepo.create({email,password,age,fName,lName, userName, gender:gender?(gender as UserGender):UserGender.MALE});
        if(!user){
            throw new ForbiddenException("User not created");
        }
        await this.sendOtp(user._id);
        return user;
    }

     async reSendOtp(body:reSendOtpDto){
        const {email} = body;
        const user = await this.userRepo.findOne(
            { email, confirmed: { $exists: false } },  
            undefined,                                      
            { populate: { path: "otp" } }              
        );
        if(!user){
            throw new ConflictException("User does not exist");
        }

        if((user.otp as any)?.length>0){
            throw new BadRequestException("Otp already sent")
        }
        
        await this.sendOtp(user._id);
        return {message:"Otp sent successfully",user};
    }

     async confirmEmail(body:confirmEmailDto){
        const {email,code} = body;
        const user = await this.userRepo.findOne(
            { email, confirmed: { $exists: false } },  
            undefined,                                      
            { populate: { path: "otp" } }              
        );
        if(!user){
            throw new ConflictException("User does not exist or already confirmed");
        }

        if(!await Compare(code,(user.otp as any)[0].code)){
            throw new BadRequestException("Invalid Otp");
        }
        
       user.confirmed=true;
       await user.save();
       await this.otpRepo.deleteOne({createdBy:user._id, type:OtpTypeEnum.CONFIRM_EMAIL});
       return {message:"Email confirmed successfully"};
    }

      async login(body:loginDto){
        const {email,password} = body;
        const user = await this.userRepo.findOne(
            { email, confirmed: { $exists: true } },  
                      
        );
        if(!user){
            throw new ConflictException("User does not exist or not confirmed yet");
        }

        if(!await Compare(password,user.password)){
            throw new BadRequestException("Invalid Otp");
        }
        
       const access_token = await this.tokenService.GenerateToken({payload:{id:user._id,email:user.email},options:{secret:user.role==UserRole.USER?process.env.ACCESS_TOKEN_USER!:process.env.ACCESS_TOKEN_ADMIN!,expiresIn:'1h'}})
       const refresh_token = await this.tokenService.GenerateToken({payload:{id:user._id,email:user.email},options:{secret:user.role==UserRole.USER?process.env.REFRESH_TOKEN_USER!:process.env.REFRESH_TOKEN_ADMIN!,expiresIn:'1y'}})
       return {message:"User logged in successfully",access_token,refresh_token};
    }

   
   uploadFile(file:Express.Multer.File, user: HUserDocument) {
      return this.s3Service.uploadFile({
        file,
        path: `users/${user._id}`
      })
   }

}