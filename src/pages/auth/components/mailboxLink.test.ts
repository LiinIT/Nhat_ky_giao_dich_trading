import { describe, expect, it } from 'vitest';
import { mailboxFor } from './mailboxLink';

describe('mailboxFor', () => {
  it('picks the provider inbox from the email domain', () => {
    expect(mailboxFor('a@gmail.com').name).toBe('Gmail');
    expect(mailboxFor('a@hotmail.com').name).toBe('Outlook');
    expect(mailboxFor('a@yahoo.com.vn').name).toBe('Yahoo Mail');
    expect(mailboxFor('a@company.vn').name).toBe('Gmail');
  });
});
