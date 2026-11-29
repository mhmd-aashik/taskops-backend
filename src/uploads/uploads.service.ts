import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { createReadStream } from 'node:fs';
import { access } from 'node:fs/promises';
import { StreamableFile } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UploadsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async uploadImage(taskId: string, file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Image is required');
    }

    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    let image: Buffer;

    try {
      image = await sharp(file.buffer, {
        limitInputPixels: 25_000_000,
      })
        .resize({
          width: 1920,
          height: 1920,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 85 })
        .toBuffer();
    } catch {
      throw new BadRequestException('Invalid image');
    }

    const filename = `${randomUUID()}.webp`;

    const uploadDir = this.config.get<string>('UPLOAD_DIR', './uploads');

    await mkdir(uploadDir, { recursive: true });

    const filePath = join(uploadDir, filename);

    await writeFile(filePath, image, { flag: 'wx' });

    try {
      return await this.prisma.attachment.create({
        data: {
          taskId,
          filename,
          originalName: file.originalname,
          mimeType: 'image/webp',
          size: image.length,
        },
      });
    } catch (error) {
      await unlink(filePath).catch(() => undefined);
      throw error;
    }
  }

  async getImage(id: string, download = false) {
    const attachment = await this.prisma.attachment.findUnique({
      where: { id },
    });

    if (!attachment) {
      throw new NotFoundException('Attachment not found');
    }

    const uploadDir = this.config.get<string>('UPLOAD_DIR', './uploads');

    const filePath = join(uploadDir, attachment.filename);

    try {
      await access(filePath);
    } catch {
      throw new NotFoundException('Image file not found');
    }

    return new StreamableFile(createReadStream(filePath), {
      type: attachment.mimeType,
      disposition: download
        ? `attachment; filename="${attachment.filename}"`
        : `inline; filename="${attachment.filename}"`,
      length: attachment.size,
    });
  }
}
