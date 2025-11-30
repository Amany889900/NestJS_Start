import { BadRequestException, Injectable } from "@nestjs/common";
import jwt, { JwtPayload } from "jsonwebtoken"
import { TokenTypeEnum } from "../enums";
import { JwtService, JwtSignOptions, JwtVerifyOptions } from "@nestjs/jwt";
import { UserRepo } from "src/DB/repositories/user.repo";



@Injectable()
export class TokenService{
  constructor(
    private readonly jwtService:JwtService,
    private readonly userRepo: UserRepo
  ){}
 GenerateToken = async({payload,options}:{
    payload:Object,
    options?:JwtSignOptions
}):Promise<string>=>{
    return this.jwtService.signAsync(payload,options)
}

 VerifyToken = async ({token,options}:{
    token:string,
    options?: JwtVerifyOptions
}):Promise<JwtPayload>=>{
  return this.jwtService.verifyAsync(token,options);
}

 GetSignature = async(prefix:string,tokenType:TokenTypeEnum = TokenTypeEnum.access)=>{
   if(tokenType === TokenTypeEnum.access){
    if(prefix === process.env.BEARER_USER){
        return  process.env.ACCESS_TOKEN_USER;
    }else if(prefix === process.env.BEARER_ADMIN){
        return  process.env.ACCESS_TOKEN_ADMIN;
    }else{
        return null;
    }
   }
   if(tokenType === TokenTypeEnum.refresh){
     if(prefix === process.env.BEARER_USER){
        return  process.env.REFRESH_TOKEN_USER;
    }else if(prefix === process.env.BEARER_ADMIN){
        return  process.env.REFRESH_TOKEN_ADMIN;
    }else{
        return null;
    }
   }
   return null;
}

decodedTokenAndFetchUser = async(token:string,signature:string)=>{
    const decoded_access_token = await this.VerifyToken({token,options:{secret:signature}}) ;
     if(!(decoded_access_token?.email)){
       throw new BadRequestException("Invalid token");
     }

    const user = await this.userRepo.findOne({email:decoded_access_token.email});
    if(!user){
      throw new BadRequestException("User does not exist");
    }

    if(!user?.confirmed){
      throw new BadRequestException("Please confirm email first");
    }

    // if(await _revokeToken.findOne({tokenId:decoded_access_token?.jti})){
    //   throw new BadRequestException("Token has been revoked");
    // }

    // if(user?.changeCredentials?.getTime()!> decoded_access_token?.iat! *1000 ){
    //   throw new BadRequestException("Token has been revoked");
    // }

    return {decoded_access_token,user}
}

}







