// Takes the monetization config as an argument so Node tests can call it directly.
const planNames = config => Object.fromEntries(Object.entries(config.products).map(([key, id]) => [id, key.replace('family', 'Family ').replace(/^./, letter => letter.toUpperCase())]));
const shortDate = ms => new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

/** Plan name, status line and trial meter for the menu and the Your plan screen. */
export function planSummary(purchase, config, now = Date.now()) {
  if (!purchase.loaded) return { label: 'Checking your plan…', detail: 'Asking the store', filled: 0, total: 0 };
  if (purchase.status !== 'active') return { label: 'No active plan', detail: 'Choose a plan to send controls to your game.', filled: 0, total: 0 };
  const name = planNames(config)[purchase.productId] ?? 'Plan';
  if (!purchase.expiresAt) return { label: `${name} · never expires`, detail: 'Thanks for supporting Thumble.', filled: 0, total: 0 };
  const left = Math.max(0, Math.ceil((purchase.expiresAt - now) / 86_400_000));
  if (purchase.inTrial) return { label: `${name} · free trial`, detail: `Trial ends ${shortDate(purchase.expiresAt)}${purchase.willRenew ? ', then your plan starts' : ''}`, filled: Math.max(0, config.trialDays - left), total: config.trialDays };
  return { label: name, detail: `${purchase.willRenew ? 'Renews' : 'Ends'} ${shortDate(purchase.expiresAt)}`, filled: 0, total: 0 };
}

/** The store's own page for managing a subscription; Lifetime has none. */
export function manageSubscriptionURL(purchase, platform, packageName = 'com.thumble.android') {
  if (purchase.status !== 'active' || !purchase.expiresAt) return '';
  if (platform === 'ios') return 'https://apps.apple.com/account/subscriptions';
  if (platform === 'android') return `https://play.google.com/store/account/subscriptions?sku=${encodeURIComponent(purchase.productId)}&package=${packageName}`;
  return '';
}
