export interface ModelVariant {
  id: string;
  promptId: string;
  basedOnVersionId: string;
  modelName: string;
  contentMd: string;
  createdAt: number;
  updatedAt: number;
}

export interface CreateVariantInput {
  promptId: string;
  basedOnVersionId: string;
  modelName: string;
  contentMd: string;
}

export interface UpdateVariantInput {
  contentMd?: string;
}
