import { MongooseModule, Prop, Schema, SchemaFactory, Virtual } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { UserGender, UserProvider, UserRole } from "src/common/enums";
import { GenerateHash } from "src/common/hash/GenerateHash";
import type { HOtpDocument } from "./otp.model";


@Schema({timestamps:true, toJSON:{virtuals:true}, toObject:{virtuals:true}, strictQuery:true})
export class User{
    @Prop({type:String, required:true,minLength:3, maxLength:20, trim:true})
    fName:string;
    @Prop({type:String, required:true,minLength:3, maxLength:20, trim:true})
    lName:string;
    @Virtual({
        get(){
            return `${this.fName} ${this.lName}`;
        },
        set(value:string){
            const names=value.split(" ");
            this.fName=names[0];
            this.lName=names[1];
        }
    })
    userName:string;
    @Prop({type:String, required:true, unique:true, lowercase:true, trim:true})
    email:string;
    @Prop({type:String, required:true, trim:true})
    password:string;
    @Prop({type:Number, min:18, max:60, required:true})
    age:number;
    @Prop({type:Boolean})
    confirmed:boolean;
    @Prop({type:String,enum:UserRole, default:UserRole.USER})
    role:UserRole;
    @Prop({type:String, enum:UserGender, default:UserGender.MALE})
    gender:UserGender;
    @Prop({type:String, enum:UserProvider, default:UserProvider.LOCAL})
    provider:UserProvider;
    @Prop({type:Date, default:Date.now})
    changeCredentialsAt:Date;
    
    @Virtual()
    otp:HOtpDocument;

    @Prop({type:[{type:Types.ObjectId,ref:'Product'}]})
    wishList:Types.ObjectId[]
}

export const UserSchema=SchemaFactory.createForClass(User);
export type HUserDocument = HydratedDocument<User>;

UserSchema.virtual("otp",{
    ref:"Otp",
    localField:"_id",
    foreignField:"createdBy"
});

export const UserModel= MongooseModule.forFeatureAsync([{name:User.name, 
useFactory:()=>{
    UserSchema.pre("save", async function(next){
        if(this.isModified("password")) {
            this.password=await GenerateHash(this.password);
        }
        next();
    })
    
    return UserSchema;}
}]);