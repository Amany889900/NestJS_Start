
import { Injectable, CanActivate, ExecutionContext, BadRequestException } from '@nestjs/common';
import { Observable } from 'rxjs';
import { TokenService } from '../service';
import { Reflector } from '@nestjs/core';
import { TokenName } from '../decorators';

@Injectable()
export class AuthenticationGuard implements CanActivate {
    constructor(
        private readonly tokenService:TokenService,
        private reflector:Reflector
    ){}
  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean>{
   const typeToken = this.reflector.get(TokenName,context.getHandler());  
    let req:any;
    let authorization:string="";
    if(context.getType() === 'http'){
        req = context.switchToHttp().getRequest();
        authorization = req.headers.authorization;

    }
    else if(context.getType() === 'ws'){
       req = context.switchToWs().getClient();
       authorization = req.handshake.headers.authorization;
    }else if(context.getType() === 'rpc'){

    }

     try {
         const [prefix,token] = authorization?.split(" ") || []; // hnst8na 3nd el condition el fo2
         if(!prefix || !token){
            throw new BadRequestException("token does not exist");
         }
         const signature = await this.tokenService.GetSignature(prefix,typeToken);
    
         if(!signature){
            throw new BadRequestException("Invalid signature");
         }
    
         const decoded = await this.tokenService.decodedTokenAndFetchUser(token,signature);
    
         if(!decoded){
            throw new BadRequestException("Invalid token");
         }
         req.user=decoded?.user; // a pass el user ll middle ware el b3d kda 3n taree2 el request
         req.decoded_access_token=decoded?.decoded_access_token;
         return true;
     } catch (error) {
        throw new BadRequestException(error.message || "Invalid token");
     }

  }
}
