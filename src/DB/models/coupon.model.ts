import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Max, Min } from "class-validator";
import { HydratedDocument, Types, UpdateQuery } from "mongoose";

@Schema({timestamps:true, toJSON:{virtuals:true}, toObject:{virtuals:true}, strictQuery:true})
export class Coupon {
    @Prop({required:true,type:String, minlength:3, maxlength:20, trim:true, unique:true, lowercase:true})
    code:string


    
    @Prop({required:true,type:Number})
    @Min(1)
    @Max(100)
    amount:number

    @Prop({required:true,type:Date})
    fromDate:Date

    @Prop({required:true,type:Date})
    toDate:Date

    @Prop({type:Types.ObjectId, ref:"User", required:true})
    createdBy:Types.ObjectId

    @Prop({type:[{type:Types.ObjectId, ref:"User", required:true}]})
    usedBy:Types.ObjectId[]

    @Prop({type:Types.ObjectId, ref:"User"})
    updatedBy:Types.ObjectId

    @Prop({type:Types.ObjectId, ref:"User"})
    deletedBy:Types.ObjectId
    
    @Prop({type:Date})
    deletedAt: Date

    @Prop({type:Date})
    restoredAt:Date


}

export const CouponSchema=SchemaFactory.createForClass(Coupon);
export type HCouponDocument = HydratedDocument<Coupon>;


CouponSchema.pre(["findOne","find","findOneAndUpdate"],async function (next){
    const {paranoid,...rest} = this.getQuery();

    if(paranoid===false){
        this.setQuery({...rest,deletedAt:{$exists:true}})
    }else{
        this.setQuery({...rest,deletedAt:{$exists:false}})
    }

    next()
})

export const CouponModel= MongooseModule.forFeature([{name:Coupon.name,schema:CouponSchema}]);