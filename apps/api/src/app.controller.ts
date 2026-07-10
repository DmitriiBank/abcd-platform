import {
  Controller,
  Get,
  Header,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  getRoot(@Req() req: Request, @Res() res: Response) {
    const payload = this.appService.getRootInfo();
    const acceptsHtml = req.accepts(['html', 'json']) === 'html';

    if (acceptsHtml && payload.frontendUrl) {
      return res.redirect(302, payload.frontendUrl);
    }

    return res.status(200).json(payload);
  }
}
