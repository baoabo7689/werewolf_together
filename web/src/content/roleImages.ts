const cardUrls = import.meta.glob<string>('../../../resources/roles/*.jpg', { eager: true, query: '?url', import: 'default' });
const thumbnailUrls = import.meta.glob<string>('../../../resources/roles/thumbnails/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const roleCardUrl = (card: string) => cardUrls[`../../../resources/roles/${card}.jpg`];
export const roleThumbnailUrl = (card: string) => thumbnailUrls[`../../../resources/roles/thumbnails/${card}.webp`];
