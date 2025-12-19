import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types, UpdateQuery } from "mongoose";
import slugify  from "slugify";

@Schema({timestamps:true, toJSON:{virtuals:true}, toObject:{virtuals:true}, strictQuery:true})
export class Brand {
    @Prop({required:true,type:String, minlength:3, maxlength:50, trim:true, unique:true})
    name:string

    @Prop({type:String, default: function(){return slugify(this.name,{replacement:"-",lower:true,trim:true})}   ,minlength:3, maxlength:50, trim:true})
    slug:string

    @Prop({required:true,type:String, minlength:3, maxlength:10, trim:true})
    slogan:string

    @Prop({required:true, type:String})
    image:string

    @Prop({type:Types.ObjectId, ref:"User", required:true})
    createdBy:Types.ObjectId

    @Prop({type:Types.ObjectId, ref:"User"})
    updatedBy:Types.ObjectId

    @Prop({type:Types.ObjectId, ref:"User"})
    deletedBy:Types.ObjectId
    
    @Prop({type:Date})
    deletedAt: Date
    

    @Prop({type:Date})
    restoredAt:Date


}

export const BrandSchema=SchemaFactory.createForClass(Brand);
export type HBrandDocument = HydratedDocument<Brand>;

BrandSchema.pre(["updateOne","findOneAndUpdate"], async function(next){
    const update = this.getUpdate() as UpdateQuery<Brand>
    if(update.name){
      update.slug = slugify(update.name,{replacement:"-",lower:true,trim:true})
    }
    next();
})

BrandSchema.pre(["findOne","find","findOneAndUpdate"],async function (next){
    const {paranoid,...rest} = this.getQuery();

    if(paranoid===false){
        this.setQuery({...rest,deletedAt:{$exists:true}})
    }else{
        this.setQuery({...rest,deletedAt:{$exists:false}})
    }

    next()
})

export const BrandModel= MongooseModule.forFeature([{name:Brand.name,schema:BrandSchema}]);