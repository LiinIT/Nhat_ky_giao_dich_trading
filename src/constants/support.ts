export const SUPPORT_EMAIL = 'hongockhanh.it@gmail.com';
export const SUPPORT_ZALO = '0368696904';
export const SUPPORT_ZALO_URL = `https://zalo.me/${SUPPORT_ZALO}`;

export function supportMailUrl(subject: string, body: string): string {
  const params = new URLSearchParams({ view: 'cm', fs: '1', to: SUPPORT_EMAIL, su: subject, body });
  return `https://mail.google.com/mail/?${params.toString()}`;
}
