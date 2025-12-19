import { BadRequestException } from "@nestjs/common";
import { Request } from "express";
import multer, { FileFilterCallback } from "multer";
import { StorageEnum } from "src/common";
import { fileValidation } from "./multer.fileValidation";
import { v4 as uuidv4 } from "uuid";
import os from "node:os";




export const multerCloud = (
    {
  fileTypes = fileValidation.image,
  storeType = StorageEnum.cloud,
  maxSize = 5
}:{
    fileTypes?:string[],
    storeType?:StorageEnum,
    maxSize?:number
}
) => {
    return{
        storage : storeType===StorageEnum.cloud ? multer.memoryStorage():multer.diskStorage({
        destination: os.tmpdir(),
        filename(req:Request,file:Express.Multer.File,cb){
           cb(null,`${uuidv4()}_${file.originalname}`)
        }
    }),

     fileFilter : (req:Request,file:Express.Multer.File,cb:(error: Error | null, acceptFile: boolean) => void):void =>{
        if(fileTypes.includes(file.mimetype)){
            cb(null,true);
        }
        else{
           cb(new BadRequestException("Invalid file type"),false)
        }
    }
    }
}