import { BadRequestException } from '@nestjs/common';
import { PostRepository } from '../../domain/repositories/post.repository';

export function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 100);

  if (base.length >= 3) {
    return base;
  }

  return `post-${Math.random().toString(36).slice(2, 8)}`;
}

export function validateManualSlug(rawSlug: string): string {
  const slug = rawSlug.trim();

  if (!slug) {
    throw new BadRequestException('Slug cannot be empty');
  }

  if (slug.length < 3 || slug.length > 100) {
    throw new BadRequestException('Slug must be between 3 and 100 characters');
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new BadRequestException(
      'Slug must contain only lowercase letters, numbers, and hyphens',
    );
  }

  return slug;
}

export async function generateUniqueSlug(
  title: string,
  postRepository: PostRepository,
): Promise<string> {
  const baseSlug = slugifyTitle(title);
  let candidate = baseSlug;
  let sequence = 2;

  while (await postRepository.slugExists(candidate)) {
    const suffix = `-${sequence}`;
    const trimmedBase = baseSlug.slice(0, Math.max(3, 100 - suffix.length));
    candidate = `${trimmedBase}${suffix}`;
    sequence += 1;
  }

  return candidate;
}
