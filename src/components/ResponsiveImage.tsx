import type { ImgHTMLAttributes } from 'react';

interface ImageAssetMeta {
  stem: string;
  width: number;
  height: number;
  maxVariantWidth: number;
}

const IMAGE_META_MAP: Record<string, ImageAssetMeta> = {
  '/images/backstage-light.jpg': {
    stem: '/images/backstage-light',
    width: 682,
    height: 1024,
    maxVariantWidth: 682,
  },
  '/images/before-after-full.jpg': {
    stem: '/images/before-after-full',
    width: 1024,
    height: 817,
    maxVariantWidth: 960,
  },
  '/images/founder-brush.jpg': {
    stem: '/images/founder-brush',
    width: 682,
    height: 1024,
    maxVariantWidth: 682,
  },
  '/images/founder-studio.jpg': {
    stem: '/images/founder-studio',
    width: 682,
    height: 1024,
    maxVariantWidth: 682,
  },
  '/images/hero-editorial.jpg': {
    stem: '/images/hero-editorial',
    width: 768,
    height: 1024,
    maxVariantWidth: 768,
  },
  '/images/look-bridal-1.jpg': {
    stem: '/images/look-bridal-1',
    width: 768,
    height: 1024,
    maxVariantWidth: 768,
  },
  '/images/look-bridal-2.jpg': {
    stem: '/images/look-bridal-2',
    width: 768,
    height: 1024,
    maxVariantWidth: 768,
  },
  '/images/look-bronze-1.jpg': {
    stem: '/images/look-bronze-1',
    width: 682,
    height: 1024,
    maxVariantWidth: 682,
  },
  '/images/look-bronze-2.jpg': {
    stem: '/images/look-bronze-2',
    width: 682,
    height: 1024,
    maxVariantWidth: 682,
  },
  '/images/look-creative-1.jpg': {
    stem: '/images/look-creative-1',
    width: 682,
    height: 1024,
    maxVariantWidth: 682,
  },
  '/images/look-creative-2.jpg': {
    stem: '/images/look-creative-2',
    width: 682,
    height: 1024,
    maxVariantWidth: 682,
  },
  '/images/look-creative-3.jpg': {
    stem: '/images/look-creative-3',
    width: 682,
    height: 1024,
    maxVariantWidth: 682,
  },
  '/images/look-smoky-1.jpg': {
    stem: '/images/look-smoky-1',
    width: 768,
    height: 1024,
    maxVariantWidth: 768,
  },
  '/images/look-smoky-2.jpg': {
    stem: '/images/look-smoky-2',
    width: 768,
    height: 1024,
    maxVariantWidth: 768,
  },
  '/images/transform-after.jpg': {
    stem: '/images/transform-after',
    width: 510,
    height: 817,
    maxVariantWidth: 510,
  },
  '/images/transform-before.jpg': {
    stem: '/images/transform-before',
    width: 510,
    height: 817,
    maxVariantWidth: 510,
  },
};

export interface ResponsiveImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  src: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
}

/**
 * Рендерит адаптивный WebP-вариант (480w / 960w) для встроенных изображений
 * с точными width/height для предотвращения скачков вёрстки (CLS),
 * и безопасно откатывается на обычный <img> для новых файлов от заказчика.
 */
export function ResponsiveImage({
  src,
  alt,
  sizes = '(max-width: 639px) 92vw, (max-width: 1023px) 48vw, 33vw',
  priority = false,
  className = '',
  loading,
  decoding,
  fetchPriority,
  ...rest
}: ResponsiveImageProps) {
  const meta = IMAGE_META_MAP[src];
  const resolvedLoading = loading ?? (priority ? 'eager' : 'lazy');
  const resolvedDecoding = decoding ?? (priority ? 'sync' : 'async');
  const resolvedFetchPriority = fetchPriority ?? (priority ? 'high' : undefined);

  if (!meta) {
    return (
      <img
        src={src}
        alt={alt}
        loading={resolvedLoading}
        decoding={resolvedDecoding}
        fetchPriority={resolvedFetchPriority}
        className={className}
        {...rest}
      />
    );
  }

  return (
    <picture className="block h-full w-full">
      <source
        type="image/webp"
        srcSet={`${meta.stem}-480w.webp 480w, ${meta.stem}-960w.webp ${meta.maxVariantWidth}w`}
        sizes={sizes}
      />
      <img
        src={src}
        alt={alt}
        width={meta.width}
        height={meta.height}
        loading={resolvedLoading}
        decoding={resolvedDecoding}
        fetchPriority={resolvedFetchPriority}
        className={className}
        {...rest}
      />
    </picture>
  );
}
