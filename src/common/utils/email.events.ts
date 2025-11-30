
import { EventEmitter } from "events";
import { emailTemplate,sendEmail } from "../service/email";
import { OtpTypeEnum } from "src/common/enums";

export const eventEmitter = new EventEmitter();

 eventEmitter.on(OtpTypeEnum.CONFIRM_EMAIL,async(data)=>{

        const {email,otp} = data
       
        await sendEmail({to:email,subject:"Confirm Email to complete sign up",html:emailTemplate(otp as unknown as string,"Email confirmation")})
 });

  eventEmitter.on("confirmUpdatedEmail",async(data)=>{

        const {email,otp} = data
       
        await sendEmail({to:email,subject:"Confirm Email to complete update",html:emailTemplate(otp as unknown as string,"Email confirmation")})
 });

eventEmitter.on(OtpTypeEnum.FORGET_PASSWORD,async(data)=>{

        const {email,otp} = data
       
        await sendEmail({to:email,subject:"Confirm Email to reset password",html:emailTemplate(otp as unknown as string,"Email confirmation")})
 });

 eventEmitter.on("twoStepVeri",async(data)=>{

        const {email,otp} = data
       
        await sendEmail({to:email,subject:"Confirm Email to enable 2-step verification",html:emailTemplate(otp as unknown as string,"Email confirmation")})
 });

  eventEmitter.on("loginWithTwoStepVeri",async(data)=>{

        const {email,otp} = data
       
        await sendEmail({to:email,subject:"Login with 2-step verification",html:emailTemplate(otp as unknown as string,"Login with 2-step verification")})
 });



