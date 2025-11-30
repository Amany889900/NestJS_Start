

import { applyDecorators, UseGuards } from '@nestjs/common';
import { TokenTypeEnum, UserRole } from '../enums';
import { Token } from './token.decorator';
import { AuthenticationGuard } from '../guards';
import { AuthorizationGuard } from '../guards/authorization.guard';
import { Role } from './role.decorator';


// Decorator composition

export function Auth({typeToken = TokenTypeEnum.access,role = [UserRole.USER]}:{typeToken?:TokenTypeEnum,role?:UserRole[]} ={}) {
  return applyDecorators(
     // @SetMetadata("typeToken",TokenTypeEnum.access)
    Token(typeToken),
    // @SetMetadata("access_roles",[UserRole.USER])
    Role(role),
    UseGuards(AuthenticationGuard,AuthorizationGuard)
  );
}
