import { IsEmail, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, IsStrongPassword, Length, Matches, Max, Min, ValidateIf } from "class-validator";
import { IsMatch } from "src/common/decorators";
import { UserGender } from "src/common/enums";
import { User } from "src/DB";


export class reSendOtpDto{
    @IsEmail({}, {message:"Invalid email format"})
    @IsString()
    @IsNotEmpty({message:"Email is required"})
    email:string;
}

export class confirmEmailDto extends reSendOtpDto{
    @IsNotEmpty({message:"Otp is required"})
    @IsString({message:"Otp must be a string"})
    @Matches(/^\d{6}$/)
    code:string;
}

export class loginDto extends reSendOtpDto{
    @IsStrongPassword()
    @IsNotEmpty({message:"Password is required"})
    password:string;
}

export class signUpDto extends loginDto{

    @Length(3,15,{message:"First name must be between 3 and 15 characters"})
    @IsString({message:"First name must be a string"})
    @IsNotEmpty({message:"First name is required"})
    @ValidateIf((data:signUpDto)=>{
        return Boolean(!data.userName);
    })
    fName:string;
    @Length(3,15,{message:"Last name must be between 3 and 15 characters"})
    @IsString({message:"Last name must be a string"})
    @IsNotEmpty({message:"Last name is required"})
    @ValidateIf((data:signUpDto)=>{
        return Boolean(!data.userName);
    })
    lName:string;

    @Length(7,31,{message:"username name must be between 7 and 31 characters"})
    @IsString({message:"Username must be a string"})
    @IsNotEmpty({message:"Username is required"})
    @ValidateIf((data:signUpDto)=>{
        return Boolean(!data.fName && !data.lName);
    })
    userName:string;

   

    @IsNotEmpty({message:"Age is required"})
    @Min(18,{message:"Age must be at least 18"})
    @Max(120,{message:"Age must be at most 120"})
    @IsNumber({}, {message:"Age must be a number"})
    age:number;
    
    @IsEnum(UserGender)
    @IsOptional()
    gender?:string;

    
    @IsMatch(['password'], { message: 'Passwords do not match' })
    @ValidateIf((data:signUpDto)=>{
    return Boolean(data.password);
    })

    cPassword:string;
}