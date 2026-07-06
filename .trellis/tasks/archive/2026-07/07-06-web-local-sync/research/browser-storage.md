# Browser Storage Research

## Question

Which browser storage mechanism fits a Chrome extension that needs a structured local cache of prompt records for fast reads and manual/daily synchronization?

## Sources

- MDN IndexedDB API: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
- MDN Web Storage API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API
- Chrome Extensions `chrome.storage` API: https://developer.chrome.com/docs/extensions/reference/api/storage

## Findings

- IndexedDB is designed for significant amounts of structured client-side data, supports indexes, transactions, and asynchronous access. It fits prompt records, tags, versions, variants, and sync metadata.
- Web Storage (`localStorage` / `sessionStorage`) is key-value storage and synchronous. MDN explicitly warns that larger operations can block responsiveness, so it is not a good fit for prompt content and version bodies.
- `chrome.storage` is extension-specific, asynchronous, and useful for user data/state. Chrome documents `storage.sync` as suitable for synced user settings and notes quota limits. It is better for small extension settings and sync metadata than full prompt/version content.
- Chrome documentation also says extension service workers cannot use Web Storage, while MDN documents IndexedDB as available in Web Workers. That matters because this extension has a background service worker that imports `src/db`.

## Recommendation

Use IndexedDB as the local read cache for structured prompt data. Use a small metadata store inside the same IndexedDB database for:

- last successful sync time
- last successful sync local date
- sync status/error summary if needed

Avoid adding a new storage dependency for the MVP unless the native IndexedDB wrapper becomes too large or error-prone during implementation.

## Confidence

High. The decision is supported by official MDN and Chrome extension documentation. The main limitation is that exact future data volume is unknown, so the implementation should keep cache schema simple and replaceable.
