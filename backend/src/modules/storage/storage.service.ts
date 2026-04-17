import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly s3: S3Client;
  private readonly bucket: string;

  constructor(private readonly configService: ConfigService) {
    const endpoint = configService.get<string>('STORAGE_ENDPOINT');
    this.s3 = new S3Client({
      region: configService.get<string>('storage.region') ?? 'us-east-1',
      credentials: {
        accessKeyId: configService.get<string>('storage.accessKey') ?? '',
        secretAccessKey: configService.get<string>('storage.secretKey') ?? '',
      },
      // For Cloudflare R2, set STORAGE_ENDPOINT in env
      ...(endpoint ? { endpoint, forcePathStyle: true } : {}),
    });
    this.bucket = configService.get<string>('storage.bucket') ?? 'lam3a-uploads';
  }

  async uploadFile(
    file: Express.Multer.File,
    folder: string = 'uploads',
    tenantId?: string,
  ): Promise<{ url: string; key: string }> {
    const ext = file.originalname.split('.').pop();
    const key = `${tenantId ? `${tenantId}/` : ''}${folder}/${uuidv4()}.${ext}`;

    await this.s3.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );

    const url = `https://${this.bucket}.s3.amazonaws.com/${key}`;
    return { url, key };
  }

  async deleteFile(key: string): Promise<void> {
    try {
      await this.s3.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
    } catch (err) {
      this.logger.error(`Failed to delete file ${key}: ${String(err)}`);
    }
  }

  async getSignedDownloadUrl(key: string, expiresIn = 3600): Promise<string> {
    return getSignedUrl(
      this.s3,
      new GetObjectCommand({ Bucket: this.bucket, Key: key }),
      { expiresIn },
    );
  }
}
