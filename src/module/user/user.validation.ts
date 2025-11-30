

import { UserGender } from "src/common";
import * as z from "zod";

export const addUserSchema = z.strictObject({
    fName:z.string().min(3).max(255),
    lName:z.string().min(3).max(255),
    age:z.number().min(18).max(120),
    email:z.string().email(),
    gender:z.enum([UserGender.MALE,UserGender.FEMALE]).optional(),
    password:z.string().min(6).max(255),
    cPassword:z.string().min(6).max(255)
}).superRefine((data,ctx)=>{
    if(data.password!==data.cPassword){
        ctx.addIssue({
            code:"custom",
            path:["cPassword"],
            message:"Password do not match"}    )}});