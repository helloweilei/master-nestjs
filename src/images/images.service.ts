import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import COS from 'cos-nodejs-sdk-v5';
import path from 'path';

@Injectable()
export class ImagesService {
  private cos: COS;

  constructor(private configService: ConfigService) {
    const cosSecretId = this.configService.get<string>('COS_SECRET_ID');
    const cosSecretKey = this.configService.get<string>('COS_SECRET_KEY');

    if (!cosSecretId || !cosSecretKey) {
      throw new InternalServerErrorException(
        'COS 配置缺失 (SecretId 或 SecretKey)',
      );
    }
    this.cos = new COS({
      SecretId: cosSecretId,
      SecretKey: cosSecretKey,
    });
  }

  /**
   * 从腾讯云 COS 获取所有图片信息
   * @returns 包含图片对象列表的数组
   */
  async findAll(): Promise<any[]> {
    const bucket = this.configService.get<string>('COS_BUCKET');
    const region = this.configService.get<string>('COS_REGION');

    if (!bucket || !region) {
      throw new InternalServerErrorException('COS 配置缺失 (Bucket 或 Region)');
    }

    return new Promise((resolve, reject) => {
      this.cos.getBucket(
        {
          Bucket: bucket,
          Region: region,
        },
        (err, data) => {
          if (err) {
            reject(new InternalServerErrorException('获取 COS 图片列表失败'));
          } else {
            // COS 响应中的 Contents 包含了桶内的对象列表
            resolve(
              (data.Contents || [])
                .filter((item) => {
                  const extname = path.extname(item.Key || '').toLowerCase();
                  return ['.jpg', '.png', '.jpeg', '.gif', '.webp'].includes(
                    extname,
                  );
                })
                .map((item) => {
                  const url = this.cos.getObjectUrl({
                    Bucket: bucket,
                    Region: region,
                    Key: item.Key,
                    Sign: true, // 生成带签名的 URL
                    Expires: 3600, // 有效期 1 小时
                  });
                  return {
                    name: item.Key,
                    url: url,
                    size: item.Size,
                    lastModified: item.LastModified,
                  };
                }),
            );
          }
        },
      );
    });
  }
}
