import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

type CreateUploadTargetInput = {
  audioAssetId: string;
  fileName: string;
  mimeType: string;
  ownerId: string;
};

type UploadTarget = {
  publicUrl: string;
  storageKey: string;
  uploadUrl: string;
};

const storageProvider = process.env.STORAGE_PROVIDER ?? 'dev';

export async function createUploadTarget(
  input: CreateUploadTargetInput,
): Promise<UploadTarget> {
  const storageKey = `recordings/${input.ownerId}/${input.audioAssetId}/${sanitizeFileName(input.fileName)}`;

  if (process.env.NODE_ENV === 'production' && storageProvider === 'dev') {
    throw new Error(
      'Development upload URLs are not allowed in production. Configure a real storage provider.',
    );
  }

  if (storageProvider === 'dev') {
    return {
      publicUrl: `https://assets.readu.local/${storageKey}`,
      storageKey,
      uploadUrl: `readu-dev-upload://${storageKey}`,
    };
  }

  if (storageProvider === 'r2' || storageProvider === 's3') {
    return createS3CompatibleUploadTarget(input, storageKey);
  }

  throw new Error(
    `Unsupported STORAGE_PROVIDER "${storageProvider}". Use dev, r2, or s3.`,
  );
}

function sanitizeFileName(fileName: string) {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, '-');
}

async function createS3CompatibleUploadTarget(
  input: CreateUploadTargetInput,
  storageKey: string,
) {
  const bucket = requireEnv('STORAGE_BUCKET');
  const region = process.env.STORAGE_REGION ?? 'auto';
  const endpoint = process.env.STORAGE_ENDPOINT;
  const accessKeyId = requireEnv('STORAGE_ACCESS_KEY_ID');
  const secretAccessKey = requireEnv('STORAGE_SECRET_ACCESS_KEY');
  const publicBaseUrl = requireEnv('STORAGE_PUBLIC_BASE_URL').replace(/\/$/, '');

  const client = new S3Client({
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
    endpoint,
    forcePathStyle: storageProvider === 'r2',
    region,
  });

  const command = new PutObjectCommand({
    Bucket: bucket,
    ContentType: input.mimeType,
    Key: storageKey,
  });

  return {
    publicUrl: `${publicBaseUrl}/${storageKey}`,
    storageKey,
    uploadUrl: await getSignedUrl(client, command, { expiresIn: 15 * 60 }),
  };
}

function requireEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is required for ${storageProvider} storage.`);
  }

  return value;
}
