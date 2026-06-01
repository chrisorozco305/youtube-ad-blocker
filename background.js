// Toggle the declarativeNetRequest ruleset when enabled state changes
chrome.storage.onChanged.addListener((changes) => {
  if (!('enabled' in changes)) return;
  const enabled = changes.enabled.newValue;
  chrome.declarativeNetRequest.updateEnabledRulesets(
    enabled
      ? { enableRulesetIds: ['ruleset_1'], disableRulesetIds: [] }
      : { enableRulesetIds: [], disableRulesetIds: ['ruleset_1'] }
  );
});

// Apply correct ruleset state on startup
chrome.storage.sync.get('enabled', ({ enabled }) => {
  const isEnabled = enabled !== false;
  chrome.declarativeNetRequest.updateEnabledRulesets(
    isEnabled
      ? { enableRulesetIds: ['ruleset_1'], disableRulesetIds: [] }
      : { enableRulesetIds: [], disableRulesetIds: ['ruleset_1'] }
  );
});
