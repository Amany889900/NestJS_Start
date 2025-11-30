import { registerDecorator, ValidationArguments, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from "class-validator";
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

@ValidatorConstraint({name:"matchFields",async:false})

export class MatchFields implements ValidatorConstraintInterface{
    validate(value:string,args:ValidationArguments){
        console.log({value,args});
        return value===args.object[args.constraints[0]];
    }
}
export function IsMatch(contraints:string[],validationOptions?:ValidationOptions){
    return function (object: Object, propertyName: string) {
        registerDecorator({
            target: object.constructor,
            propertyName: propertyName,
            options: validationOptions, 
            constraints: contraints,
            validator:MatchFields
        })
    }
}




export const User = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
