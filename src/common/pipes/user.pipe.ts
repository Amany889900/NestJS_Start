// import { ArgumentMetadata, HttpException, HttpStatus, Injectable, PipeTransform } from "@nestjs/common";


// @Injectable()

// export class MatchPassword implements PipeTransform{
//     transform(value:any, metadata: ArgumentMetadata){
//         console.log({value,metadata});

//         if(value.password!==value.cPassword){
//             // throw new Error("Password do not match");
//             throw new HttpException("Password do not match",HttpStatus.BAD_REQUEST);
//         }
//         return value;
//     }
// }


import { PipeTransform, ArgumentMetadata, BadRequestException, HttpException, HttpStatus } from '@nestjs/common';
import {  ZodType  } from 'zod';

export class ZodValidationPipe implements PipeTransform {
  constructor(private schema: ZodType) {}

  transform(value: unknown, metadata: ArgumentMetadata) {

      const {success,error} = this.schema.safeParse(value);
      if(!success){
        throw new HttpException({
            message:"Validation error",
            error:error.issues.map((issue)=>{
                return {path:issue.path,message:issue.message};
            })
        },HttpStatus.BAD_REQUEST)
      }
        return value;
  }
}
