export interface Tag {
  id: string;
  name: string;
  color: string;
  createdAt: number;
}

export interface PromptTag {
  id: string;
  promptId: string;
  tagId: string;
}

export interface CreateTagInput {
  name: string;
  color: string;
}

export interface UpdateTagInput {
  name?: string;
  color?: string;
}

export interface TagWithCount extends Tag {
  promptCount: number;
}
