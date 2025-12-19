import { registerDecorator, ValidationArguments, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from "class-validator";
import { createParamDecorator, ExecutionContext } from '@nestjs/common';


export function AtLeastOne(RequiredFields:string[],validationOptions?:ValidationOptions){
    return function (constructor:Function) {
        registerDecorator({
            target: constructor,
            propertyName:"",
            options: validationOptions, 
            constraints: RequiredFields,
            validator:{
                 validate(value:string,args:ValidationArguments){
                 console.log({value,args});
                 return RequiredFields.some(field=>args.object[field]);
            },
            defaultMessage(args:ValidationArguments){
                return "At least one of the fields is required"
            }
            }
        })
    }
}





