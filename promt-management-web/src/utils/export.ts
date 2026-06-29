import type { Prompt, PromptVersion, ModelVariant, Tag } from '../types';
import {
  getPromptById,
  getTagsForPrompt,
  getVersionsForPrompt,
  getVariantsForPrompt,
} from '../db';

export interface ExportData {
  version: string;
  exportedAt: number;
  prompt: Prompt;
  tags: Tag[];
  versions: PromptVersion[];
  variants: ModelVariant[];
}

export async function buildExportData(promptId: string): Promise<ExportData> {
  const prompt = await getPromptById(promptId);
  if (!prompt) throw new Error('提示词不存在');

  const [tags, versions, variants] = await Promise.all([
    getTagsForPrompt(promptId),
    getVersionsForPrompt(promptId),
    getVariantsForPrompt(promptId),
  ]);

  return {
    version: '1.0',
    exportedAt: Date.now(),
    prompt,
    tags,
    versions,
    variants,
  };
}

export function exportAsJson(data: ExportData): string {
  return JSON.stringify(data, null, 2);
}

export function exportAsMarkdown(data: ExportData): string {
  const { prompt, tags, versions, variants } = data;
  const lines: string[] = [];

  lines.push(`# ${prompt.title}`);
  lines.push('');
  if (prompt.description) {
    lines.push(`> ${prompt.description}`);
    lines.push('');
  }
  if (tags.length > 0) {
    lines.push(`**标签:** ${tags.map((t) => `\`${t.name}\``).join(' ')}`);
    lines.push('');
  }
  lines.push('---');
  lines.push('');

  // Versions
  const sortedVersions = [...versions].sort((a, b) => b.versionNumber - a.versionNumber);
  for (const v of sortedVersions) {
    lines.push(`## 通用版本 v${v.versionNumber}`);
    lines.push('');
    if (v.changeLog) {
      lines.push(`**变更说明:** ${v.changeLog}`);
      lines.push('');
    }
    lines.push(v.contentMd);
    lines.push('');
    lines.push('---');
    lines.push('');

    // Variants based on this version
    const versionVariants = variants.filter((mv) => mv.basedOnVersionId === v.id);
    if (versionVariants.length > 0) {
      for (const mv of versionVariants) {
        lines.push(`### ${mv.modelName} 优化版本 (基于 v${v.versionNumber})`);
        lines.push('');
        lines.push(mv.contentMd);
        lines.push('');
      }
    }
  }

  return lines.join('\n');
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
