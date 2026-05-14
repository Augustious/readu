import 'dotenv/config';

import { createUploadTarget } from '../src/providers/storageProvider.js';

const verificationBody = Buffer.from(
  `ReadU R2 verification ${new Date().toISOString()}\n`,
  'utf8',
);

const target = await createUploadTarget({
  audioAssetId: `verify-${Date.now()}`,
  fileName: 'readu-r2-verify.txt',
  mimeType: 'text/plain',
  ownerId: 'system',
});

const uploadResponse = await fetch(target.uploadUrl, {
  body: verificationBody,
  headers: {
    'Content-Type': 'text/plain',
  },
  method: 'PUT',
});

if (!uploadResponse.ok) {
  throw new Error(`R2 upload failed with HTTP ${uploadResponse.status}.`);
}

const publicResponse = await fetch(target.publicUrl);

if (!publicResponse.ok) {
  throw new Error(
    `R2 public asset check failed with HTTP ${publicResponse.status}. Confirm the public asset domain is bound to the bucket.`,
  );
}

const publicBody = await publicResponse.text();

if (publicBody !== verificationBody.toString('utf8')) {
  throw new Error('R2 public asset body did not match uploaded content.');
}

console.log('R2 upload and public asset verification passed.');
