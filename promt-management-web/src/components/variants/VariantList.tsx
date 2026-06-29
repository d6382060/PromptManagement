import React, { useEffect, useMemo } from 'react';
import { VariantCard } from './VariantCard';
import { EmptyState } from '../common/EmptyState';
import { useVariants } from '../../hooks';
import zh from '../../i18n/zh';
import { GitBranch } from 'lucide-react';

interface VariantListProps {
  promptId: string;
  versionId?: string;
}

export const VariantList: React.FC<VariantListProps> = ({ promptId, versionId }) => {
  const { variants, loadVariants } = useVariants(promptId);

  useEffect(() => {
    loadVariants();
  }, [loadVariants]);

  const filteredVariants = useMemo(() => {
    if (!versionId) return variants;
    return variants.filter((v) => v.basedOnVersionId === versionId);
  }, [variants, versionId]);

  if (filteredVariants.length === 0) {
    return (
      <EmptyState
        message={zh.variant.noVariants}
        icon={<GitBranch size={36} strokeWidth={1.5} />}
      />
    );
  }

  return (
    <div className="space-y-3">
      {filteredVariants.map((variant) => (
        <VariantCard key={variant.id} variant={variant} promptId={promptId} />
      ))}
    </div>
  );
};
