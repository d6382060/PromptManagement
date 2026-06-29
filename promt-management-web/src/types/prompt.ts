export interface Prompt {
  id: string;
  title: string;
  description: string;
  createdAt: number;
  updatedAt: number;
  isArchived: number; // 0 = active, 1 = archived (IndexedDB boolean)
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
