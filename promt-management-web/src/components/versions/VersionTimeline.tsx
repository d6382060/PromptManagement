import React, { useEffect } from 'react';
import { VersionCard } from './VersionCard';
import { EmptyState } from '../common/EmptyState';
import { useVersions } from '../../hooks';
import zh from '../../i18n/zh';
import { Layers } from 'lucide-react';

interface VersionTimelineProps {
  promptId: string;
}

export const VersionTimeline: React.FC<VersionTimelineProps> = ({ promptId }) => {
  const { versions, loadVersions } = useVersions(promptId);

  useEffect(() => {
    loadVersions();
  }, [loadVersions]);

  if (versions.length === 0) {
    return <EmptyState message={zh.version.noVersions} icon={<Layers size={36} strokeWidth={1.5} />} />;
  }

  return (
    <div className="space-y-3">
      {versions.map((version) => (
        <VersionCard key={version.id} version={version} promptId={promptId} />
      ))}
    </div>
  );
};
