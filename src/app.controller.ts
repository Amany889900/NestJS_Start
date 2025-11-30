import { Controller, Get, HttpCode, Redirect, Req, Res } from '@nestjs/common';
import { AppService } from './app.service';
import type { Request, Response } from 'express';


// @Controller("api/v1")
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  // @HttpCode(404)
  // @Redirect('https://nestjs.com', 301) can also redirect to another get api
  getHello(@Req() req:Request, @Res() res:Response): any {
    return this.appService.getHello(req,res);
  }
}
