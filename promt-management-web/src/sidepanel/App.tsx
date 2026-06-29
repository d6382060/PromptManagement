import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { PromptList } from '../components/prompts/PromptList';
import { PromptForm } from '../components/prompts/PromptForm';
import { PromptDetail } from '../components/prompts/PromptDetail';
import { VersionForm } from '../components/versions/VersionForm';
import { VersionDetail } from '../components/versions/VersionDetail';
import { VersionDiff } from '../components/versions/VersionDiff';
import { VariantForm } from '../components/variants/VariantForm';
import { VariantDetail } from '../components/variants/VariantDetail';
import { TagManager } from '../components/tags/TagManager';

const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<PromptList />} />
          <Route path="/prompts/new" element={<PromptForm />} />
          <Route path="/prompts/:promptId" element={<PromptDetail />} />
          <Route path="/prompts/:promptId/edit" element={<PromptForm />} />
          <Route path="/prompts/:promptId/versions/new" element={<VersionForm />} />
          <Route path="/prompts/:promptId/versions/:versionId" element={<VersionDetail />} />
          <Route path="/prompts/:promptId/versions/:versionId/diff" element={<VersionDiff />} />
          <Route path="/prompts/:promptId/variants/new" element={<VariantForm />} />
          <Route path="/prompts/:promptId/variants/:variantId" element={<VariantDetail />} />
          <Route path="/prompts/:promptId/variants/:variantId/edit" element={<VariantForm />} />
          <Route path="/tags" element={<TagManager />} />
        </Route>
      </Routes>
    </HashRouter>
  );
};

export default App;
