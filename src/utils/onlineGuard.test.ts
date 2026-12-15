import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyConnectivityState, probeInternetConnectivity } from './onlineGuard';

test('classifyConnectivityState denies access whenever navigator.onLine is false', () => {
  assert.equal(
    classifyConnectivityState({ navigatorOnLine: false, probeSucceeded: true }),
    false
  );
  assert.equal(
    classifyConnectivityState({ navigatorOnLine: false, probeSucceeded: false }),
    false
  );
});

test('classifyConnectivityState requires successful live probe when navigator reports online', () => {
  assert.equal(
    classifyConnectivityState({ navigatorOnLine: true, probeSucceeded: false }),
    false
  );
  assert.equal(
    classifyConnectivityState({ navigatorOnLine: true, probeSucceeded: true }),
    true
  );
});

test('probeInternetConnectivity returns false immediately when navigator.onLine is false', async () => {
  const prevNavigator = globalThis.navigator;
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { onLine: false },
  });
  try {
    const online = await probeInternetConnectivity(500);
    assert.equal(online, false);
  } finally {
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: prevNavigator,
    });
  }
});
