import { registerDecorator, ValidationArguments, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from "class-validator";
import { createParamDecorator, ExecutionContext } from '@nestjs/common';


// src/common/decorators/coupon.validator.ts (or wherever it lives)

@ValidatorConstraint({name:"CouponValidator",async:false})
export class CouponValidator implements ValidatorConstraintInterface{
    // The 'value' is the property the decorator is attached to (fromDate)
    validate(value: any, args: ValidationArguments){ 
        // value is already the Date object for fromDate
        const fromDate = value as Date
        
        // args.object holds the whole DTO instance
        const obj = args.object as any
        const toDate = obj.toDate as Date // Access toDate directly (it's also a Date object)
        const now = new Date()

        // Check 1: fromDate must be >= now
        const isCurrentOrFuture = fromDate.getTime() >= now.getTime() 
        // Check 2: fromDate must be < toDate
        const isBeforeToDate = fromDate.getTime() < toDate.getTime()

        return isCurrentOrFuture && isBeforeToDate
    }

    defaultMessage(args: ValidationArguments) {
        return "The start date must be greater than or equal to the current date and less than the end date."
    }
}