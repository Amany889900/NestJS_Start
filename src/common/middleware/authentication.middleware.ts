
import { BadRequestException, Injectable, NestMiddleware } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';
import { TokenTypeEnum } from '../enums';
import { TokenService } from 'src/common/service/token.service';
import { UserWithRequest } from '../interfaces';

export const tokenType = (typeToken:TokenTypeEnum = TokenTypeEnum.access)=>{
   return (req: UserWithRequest, res: Response, next: NextFunction)=>{
   req.typeToken = typeToken;
   next();
}
}
  

@Injectable()
export class AuthenticationMiddleware implements NestMiddleware {
  constructor(private readonly tokenService:TokenService){}
  async use(req: UserWithRequest, res: Response, next: NextFunction) {
 try {
     const {authorization} = req.headers;
     const [prefix,token] = authorization?.split(" ") || []; // hnst8na 3nd el condition el fo2
     if(!prefix || !token){
        throw new BadRequestException("token does not exist");
     }
     const signature = await this.tokenService.GetSignature(prefix,req.typeToken);

     if(!signature){
        throw new BadRequestException("Invalid signature");
     }

     const decoded = await this.tokenService.decodedTokenAndFetchUser(token,signature);

     if(!decoded){
        throw new BadRequestException("Invalid token");
     }
     req.user=decoded?.user; // a pass el user ll middle ware el b3d kda 3n taree2 el request
     req.decoded_access_token=decoded?.decoded_access_token;
     return next();
 } catch (error) {
    throw new BadRequestException(error.message || "Invalid token");
 }
};
}
