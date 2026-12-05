import { ignis } from './ignis.js';
import { troubleshooting } from './troubleshooting.js';
import { billing } from './billing.js';
import { gatekeeper } from './gatekeeper.js';
import { commandCenter } from './commandcenter.js';
import { finops } from './finops.js';
import { qrator } from './qrator.js';
import { lifecycle } from './lifecycle.js';

// Keyed by case id in data.js.
export const ARCH = {
  'agent-platform': ignis,
  troubleshooting,
  billing,
  'release-testing': gatekeeper,
  'incident-response': commandCenter,
  finops,
  'operational-access': qrator,
  lifecycle,
};
