import * as crypto from 'crypto';

// This function is for verifying the initData string from Telegram
export function verifyTelegramInitData(initData: string, botToken: string): boolean {
  if (!initData || !botToken) {
    return false;
  }

  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return false;

  params.delete('hash');
  // The data needs to be sorted alphabetically by key
  const dataCheckString = Array.from(params.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');

  try {
    const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
    const hmac = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

    // The calculated hash should be equal to the hash from initData
    return hmac === hash;
  } catch (error) {
    console.error('Error verifying initData:', error);
    return false;
  }
}
