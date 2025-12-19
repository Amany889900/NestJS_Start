import { Model } from "mongoose";
import { Brand, Cart, HBrandDocument, HCartDocument} from "../models";
import { DBRepo } from "./db.repo";
import { InjectModel } from "@nestjs/mongoose";
import { Injectable } from '@nestjs/common';

@Injectable()
export class CartRepo extends DBRepo<HCartDocument>{
    constructor(@InjectModel(Cart.name) protected override readonly model: Model<HCartDocument>){
        super(model);
    }
}