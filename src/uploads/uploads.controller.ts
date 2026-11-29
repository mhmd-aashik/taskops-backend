import {
  Controller,
  Post,
  Param,
  ParseUUIDPipe,
  UploadedFile,
  UseInterceptors,
  Get,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { UploadsService } from './uploads.service.js';

@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post('tasks/:taskId/image')
  @UseInterceptors(FileInterceptor('file'))
  uploadImage(
    @Param('taskId', ParseUUIDPipe) taskId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.uploadsService.uploadImage(taskId, file);
  }

  @Get(':id/image')
  getImage(@Param('id', ParseUUIDPipe) id: string) {
    return this.uploadsService.getImage(id);
  }

  @Get(':id/download')
  downloadImage(@Param('id', ParseUUIDPipe) id: string) {
    return this.uploadsService.getImage(id, true);
  }
}
