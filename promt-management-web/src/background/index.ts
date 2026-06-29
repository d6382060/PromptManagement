import { createPrompt } from '../db';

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
      await createPrompt({
        title: selectedText.slice(0, 50) + (selectedText.length > 50 ? '...' : ''),
        description: '',
        isArchived: 0,
        tagIds: [],
        firstVersionContent: selectedText,
        firstVersionChangeLog: '通过右键菜单保存',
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
