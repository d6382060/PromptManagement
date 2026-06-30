import type { Tag } from './tag';

export interface Prompt {
  id: string;
  title: string;
  description: string;
  createdAt: number;
  updatedAt: number;
  isArchived: number; // 0 = active, 1 = archived
  tags: Tag[];
  versionCount: number;
  variantCount: number;
}

export interface PromptPage {
  records: Prompt[];
  page: number;
  size: number;
  total: number;
  pages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface PromptListQuery {
  includeArchived?: boolean;
  keyword?: string;
  tagIds?: string[];
  page?: number;
  size?: number;
}

export interface CreatePromptInput {
  title: string;
  description: string;
  tagIds: string[];
  firstVersionContent: string;
  firstVersionChangeLog?: string;
}

export interface UpdatePromptInput {
  title?: string;
  description?: string;
  tagIds?: string[];
}
