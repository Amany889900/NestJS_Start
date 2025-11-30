
import { Injectable, CanActivate, ExecutionContext, BadRequestException, UnauthorizedException } from '@nestjs/common';

import { Reflector } from '@nestjs/core';
import { UserRole } from '../enums';
import { RoleName } from '../decorators';

@Injectable()
export class AuthorizationGuard implements CanActivate {
    constructor(
   
        private reflector:Reflector
    ){}
  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean>{

     try {
      const req = context.switchToHttp().getRequest();
      const access_roles:UserRole[] = this.reflector.get(RoleName,context.getHandler());  
         
      if(!access_roles.includes(req.user.role)){
        throw new UnauthorizedException();
      }

      return true;
        
     } catch (error) {
        throw new BadRequestException(error.message || "Not authorized");
     }

    return true;
  }
}
