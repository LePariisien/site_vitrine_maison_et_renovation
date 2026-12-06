import { describe, expect, it } from 'vitest';
import {
  isMessageStatus,
  MESSAGE_STATUS_LABELS,
  MESSAGE_STATUSES,
} from './message-status';

describe('message status helpers', () => {
  it('accepts every known status and nothing else', () => {
    for (const status of MESSAGE_STATUSES) {
      expect(isMessageStatus(status)).toBe(true);
    }
    expect(isMessageStatus('DELETED')).toBe(false);
    expect(isMessageStatus('new')).toBe(false);
    expect(isMessageStatus(undefined)).toBe(false);
    expect(isMessageStatus(3)).toBe(false);
  });

  it('has a label for every status', () => {
    for (const status of MESSAGE_STATUSES) {
      expect(MESSAGE_STATUS_LABELS[status]).toBeTruthy();
    }
  });
});
