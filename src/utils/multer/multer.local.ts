import { BadRequestException } from "@nestjs/common";
import { Request } from "express";
import multer from "multer";


export const multerLocal = ({fileTypes=[]}:{fileTypes?:string[]}) => {
    return{
        storage:multer.diskStorage({
                destination:(req:Request,file:Express.Multer.File,cb:(error: Error | null, filename: string) => void):void=>{
                    cb(null,'./uploads')
                },
                filename:(req:Request,file:Express.Multer.File,cb:(error: Error | null, filename: string) => void):void=>{
                    cb(null,Date.now()+'_'+file.originalname)
                }
            }),
            fileFilter:(req:Request,file:Express.Multer.File,cb:(error: Error | null, acceptFile: boolean) => void):void=>{
                if(!fileTypes.includes(file.mimetype)){
                    cb(new BadRequestException('Only image files are allowed!'),false);
                }else{
                    cb(null,true);
                }
            },
            limits:{
                fileSize:1024*1024*5 //5MB
            }
    }
}