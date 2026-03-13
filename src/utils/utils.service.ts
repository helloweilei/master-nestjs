import { Injectable } from '@nestjs/common';
import * as path from 'path';

@Injectable()
export class UtilsService {
  isImage(url: string) {
    const extname = path.extname(url || '').toLowerCase();
    return ['.jpg', '.png', '.jpeg', '.gif', '.webp'].includes(extname);
  }
}
