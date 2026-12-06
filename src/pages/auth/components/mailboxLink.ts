const MAILBOXES: { pattern: RegExp; name: string; url: string }[] = [
  { pattern: /@(gmail|googlemail)\.com$/i, name: 'Gmail', url: 'https://mail.google.com/mail/u/0/#inbox' },
  { pattern: /@(outlook|hotmail|live|msn)\.[a-z.]+$/i, name: 'Outlook', url: 'https://outlook.live.com/mail/' },
  { pattern: /@(yahoo|ymail)\.[a-z.]+$/i, name: 'Yahoo Mail', url: 'https://mail.yahoo.com/' },
  { pattern: /@(icloud|me|mac)\.com$/i, name: 'iCloud Mail', url: 'https://www.icloud.com/mail' },
  { pattern: /@proton(mail)?\.[a-z.]+$/i, name: 'Proton Mail', url: 'https://mail.proton.me/' },
];

export function mailboxFor(email: string): { name: string; url: string } {
  return MAILBOXES.find((mailbox) => mailbox.pattern.test(email.trim())) ?? { name: 'Gmail', url: 'https://mail.google.com/mail/u/0/#inbox' };
}
