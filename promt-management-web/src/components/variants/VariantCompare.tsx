import React from 'react';
import { MarkdownRenderer } from '../common/MarkdownRenderer';
import { MODEL_REGISTRY } from '../../types';
import zh from '../../i18n/zh';

interface VariantCompareProps {
  baseContent: string;
  baseVersionNumber: number;
  variantContent: string;
  modelName: string;
}

export const VariantCompare: React.FC<VariantCompareProps> = ({
  baseContent,
  baseVersionNumber,
  variantContent,
  modelName,
}) => {
  const modelInfo = MODEL_REGISTRY.find((m) => m.id === modelName);
  const modelDisplayName = modelInfo?.name || modelName;

  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="grid grid-cols-2 bg-gray-50 border-b">
        <div className="px-4 py-2.5 text-sm font-medium text-gray-600 border-r">
          {zh.variant.compare.general} (v{baseVersionNumber})
        </div>
        <div className="px-4 py-2.5 text-sm font-medium text-purple-700">
          {zh.variant.compare.optimized.replace('{model}', modelDisplayName)}
        </div>
      </div>
      <div className="grid grid-cols-2 divide-x" style={{ maxHeight: '600px' }}>
        <div className="overflow-y-auto p-4 bg-white">
          <MarkdownRenderer content={baseContent} />
        </div>
        <div className="overflow-y-auto p-4 bg-purple-50/30">
          <MarkdownRenderer content={variantContent} />
        </div>
      </div>
    </div>
  );
};
