import { db } from '../db';

// Create context menu when extension is installed
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'saveAsPrompt',
    title: '保存选中文本为提示词',
    contexts: ['selection'],
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, _tab) => {
  if (info.menuItemId === 'saveAsPrompt' && info.selectionText) {
    const selectedText = info.selectionText.trim();
    if (!selectedText) return;

    try {
      // Create a new prompt with the selected text
      const promptId = crypto.randomUUID();
      const now = Date.now();

      await db.prompts.add({
        id: promptId,
        title: selectedText.slice(0, 50) + (selectedText.length > 50 ? '...' : ''),
        description: '',
        createdAt: now,
        updatedAt: now,
        isArchived: 0,
      });

      await db.promptVersions.add({
        id: crypto.randomUUID(),
        promptId,
        versionNumber: 1,
        contentMd: selectedText,
        changeLog: '通过右键菜单保存',
        createdAt: now,
      });

      // Show a notification
      if (chrome.notifications) {
        chrome.notifications.create({
          type: 'basic',
          iconUrl: 'icons/icon-128.png',
          title: '提示词已保存',
          message: `"${selectedText.slice(0, 30)}..." 已保存到提示词管理器`,
        });
      }
    } catch (err) {
      console.error('Failed to save prompt from context menu:', err);
    }
  }
});

// Handle extension icon click - open side panel
chrome.action.onClicked.addListener(async (tab) => {
  await chrome.sidePanel.open({ windowId: tab.windowId });
});
