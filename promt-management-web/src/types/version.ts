export interface PromptVersion {
  id: string;
  promptId: string;
  versionNumber: number;
  contentMd: string;
  changeLog: string;
  createdAt: number;
}

export interface CreateVersionInput {
  promptId: string;
  contentMd: string;
  changeLog: string;
}
