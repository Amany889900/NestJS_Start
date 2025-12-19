import { Controller, Get, HttpCode, Next, Redirect, Req, Res } from '@nestjs/common';
import { AppService } from './app.service';
import type { NextFunction, Request, Response } from 'express';
import { S3Service } from './common/service/s3.service';
import { promisify } from 'node:util';
import { pipeline } from 'node:stream';


// @Controller("api/v1")
@Controller()
export class AppController {
  constructor(private readonly appService: AppService,
    private readonly s3Service: S3Service
  ) {}

  @Get()
  // @HttpCode(404)
  // @Redirect('https://nestjs.com', 301) can also redirect to another get api
  getHello(@Req() req:Request, @Res() res:Response): any {
    return this.appService.getHello(req,res);
  }
    writePipeLine = promisify(pipeline);
    
    @Get("/upload/*path")
    async GetFile(@Req() req:Request,@Res() res:Response, @Next() next:NextFunction){
        const {path} = req.params as unknown as {path:string[]};
        const {downloadName} = req.query as {downloadName:string};
        const Key = path.join("/");
  
       

        const result = await this.s3Service.getFile({
            Key
        })

        const stream = result.Body as NodeJS.ReadableStream;

        res.setHeader("Cross-Origin-Resource-Policy", "cross-origin"); 
        res.setHeader("Content-Type",result?.ContentType!)
        if(downloadName){
        
            res?.setHeader("Content-Disposition",`attachment; filename="${downloadName}"`);

        }
        await this.writePipeLine(stream,res);

        // return res.status(200).json({message:"success",result});
    }

}
