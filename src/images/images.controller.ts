import { Controller, Delete, Get, Param } from '@nestjs/common';
import { ImagesService } from './images.service';

@Controller('images')
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Get()
  findAll() {
    return this.imagesService.findAll();
  }

  @Delete(':key')
  delete(@Param('key') key: string) {
    return this.imagesService.deleteByKey(key);
  }
}
