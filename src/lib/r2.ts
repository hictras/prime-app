import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

export const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

export async function uploadPropertyImageToR2(file: File): Promise<{ url: string; key: string }> {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const folder = (process.env.R2_FOLDER_NAME || 'estate').replace(/^\/+|\/+$/g, '');
  const key = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  await r2.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME || 'prime',
      Key: key,
      Body: buffer,
      ContentType: file.type || 'image/jpeg',
    })
  );

  const baseUrl = (process.env.R2_PUBLIC_URL || '').replace(/\/$/, '');
  return {
    url: `${baseUrl}/${key}`,
    key,
  };
}

export async function deletePropertyImageFromR2(key: string): Promise<void> {
  if (!key) return;
  await r2.send(
    new DeleteObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME || 'prime',
      Key: key,
    })
  );
}