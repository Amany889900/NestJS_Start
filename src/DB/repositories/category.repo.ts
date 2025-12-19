import { Model } from "mongoose";
import { Brand, Category, HBrandDocument, HCategoryDocument} from "../models";
import { DBRepo } from "./db.repo";
import { InjectModel } from "@nestjs/mongoose";
import { Injectable } from '@nestjs/common';

@Injectable()
export class CategoryRepo extends DBRepo<HCategoryDocument>{
    constructor(@InjectModel(Category.name) protected override readonly model: Model<HCategoryDocument>){
        super(model);
    }
}