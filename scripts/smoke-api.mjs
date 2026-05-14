const apiBaseUrl = process.env.API_BASE_URL ?? 'http://localhost:4000';

async function request(path, init) {
  const response = await fetch(`${apiBaseUrl}${path}`, init);
  const payload = await response.json();

  if (!response.ok || payload.error) {
    throw new Error(payload.error?.message ?? `Request failed: ${path}`);
  }

  return payload.data;
}

async function requestError(path, init) {
  const response = await fetch(`${apiBaseUrl}${path}`, init);
  const payload = await response.json();

  if (response.ok && !payload.error) {
    throw new Error(`Expected request to fail: ${path}`);
  }

  return {
    code: payload.error?.code,
    message: payload.error?.message,
    status: response.status,
  };
}

const suffix = Date.now();

console.log('Checking health...');
await request('/health');

console.log('Checking feed reads...');
const feed = await request('/feed');
if (!Array.isArray(feed) || feed.length === 0) {
  throw new Error('Feed is empty.');
}

console.log('Checking today card reads...');
const todayCard = await request('/reading-cards/today');
if (!todayCard.id || !todayCard.original) {
  throw new Error('Today card response is invalid.');
}

console.log('Checking random card recommendation...');
const randomCard = await request(`/reading-cards/random?exclude=${todayCard.id}`);
if (!randomCard.id || randomCard.id === todayCard.id) {
  throw new Error('Random card response is invalid.');
}

console.log('Creating recording upload session...');
const uploadSession = await request('/recording-upload-sessions', {
  body: JSON.stringify({
    cardId: 'card-moonlit-night',
    clientRequestId: `smoke-upload-${suffix}`,
    durationSeconds: 12,
    fileName: 'smoke.m4a',
    mimeType: 'audio/mp4',
    sizeBytes: 128000,
  }),
  headers: {
    'Content-Type': 'application/json',
    'x-readu-user-id': 'user-sora',
  },
  method: 'POST',
});

if (uploadSession.uploadUrl.startsWith('http')) {
  console.log('Uploading recording object...');
  const uploadResponse = await fetch(uploadSession.uploadUrl, {
    body: Buffer.from('ReadU smoke recording payload\n', 'utf8'),
    headers: {
      'Content-Type': 'audio/mp4',
    },
    method: 'PUT',
  });

  if (!uploadResponse.ok) {
    throw new Error(`Recording object upload failed: ${uploadResponse.status}`);
  }
}

console.log('Completing recording upload session...');
await request(`/recording-upload-sessions/${uploadSession.id}/complete`, {
  body: JSON.stringify({}),
  headers: {
    'Content-Type': 'application/json',
    'x-readu-user-id': 'user-sora',
  },
  method: 'POST',
});

console.log('Publishing recording...');
const recording = await request('/recordings/publish', {
  body: JSON.stringify({
    clientRequestId: `smoke-publish-${suffix}`,
    excerpt: 'Smoke test recording from the modular implementation plan.',
    uploadSessionId: uploadSession.id,
  }),
  headers: {
    'Content-Type': 'application/json',
    'x-readu-user-id': 'user-sora',
  },
  method: 'POST',
});
if (!recording.id || !recording.audioUrl) {
  throw new Error('Published recording is missing audio data.');
}

console.log('Checking published recording appears in Feed...');
const feedAfterPublish = await request('/feed');
if (!feedAfterPublish.some((item) => item.id === recording.id && item.audioUrl)) {
  throw new Error('Published recording is missing from Feed or has no audio URL.');
}

console.log('Checking published recording detail...');
const publishedDetail = await request(`/feed/${recording.id}`);
if (publishedDetail.id !== recording.id || !publishedDetail.audioUrl) {
  throw new Error('Published recording detail is missing audio data.');
}

console.log('Liking recording...');
await request(`/recordings/${recording.id}/like`, {
  body: JSON.stringify({
    clientRequestId: `smoke-like-${suffix}`,
  }),
  headers: {
    'Content-Type': 'application/json',
    'x-readu-user-id': 'user-maya',
  },
  method: 'POST',
});

console.log('Unliking recording...');
const unlikeResult = await request(`/recordings/${recording.id}/like`, {
  headers: {
    'x-readu-user-id': 'user-maya',
  },
  method: 'DELETE',
});
if (unlikeResult.liked !== false) {
  throw new Error('Unlike response is invalid.');
}

console.log('Deleting recording...');
await request(`/recordings/${recording.id}`, {
  headers: {
    'x-readu-user-id': 'user-sora',
  },
  method: 'DELETE',
});

console.log('Checking deleted recording is hidden from Feed...');
const feedAfterDelete = await request('/feed');
if (feedAfterDelete.some((item) => item.id === recording.id)) {
  throw new Error('Deleted recording is still visible in Feed.');
}

const deletedDetail = await requestError(`/feed/${recording.id}`);
if (deletedDetail.status !== 404) {
  throw new Error('Deleted recording detail should return 404.');
}

console.log('Checking collections...');
const collections = await request('/collections');
if (!Array.isArray(collections) || collections.length === 0) {
  throw new Error('Collections list is empty.');
}

console.log('Checking collection detail...');
const firstCollectionId = collections[0].id;
const collectionDetail = await request(`/collections/${firstCollectionId}`);
if (!collectionDetail.id || !Array.isArray(collectionDetail.cards)) {
  throw new Error('Collection detail shape is invalid.');
}

console.log('Checking bookmarks for user-sora...');
const bookmarks = await request('/bookmarks', {
  headers: { 'x-readu-user-id': 'user-sora' },
});
if (!Array.isArray(bookmarks)) {
  throw new Error('Bookmarks response is not an array.');
}

console.log('Checking reading history for user-sora...');
const history = await request('/reading-history', {
  headers: { 'x-readu-user-id': 'user-sora' },
});
if (!Array.isArray(history)) {
  throw new Error('Reading history response is not an array.');
}

console.log('Smoke API passed.');
