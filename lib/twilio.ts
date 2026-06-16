import twilio from 'twilio';

// SMS reminder helpers. Two reminder types for opted-in users, fired by the
// /api/sms cron route every 30 minutes.

let cachedClient: ReturnType<typeof twilio> | null = null;

function getClient() {
  if (!cachedClient) {
    cachedClient = twilio(process.env.TWILIO_ACCOUNT_SID!, process.env.TWILIO_AUTH_TOKEN!);
  }
  return cachedClient;
}

export const SLEEP_WINDOW_MESSAGE =
  'Time to wind down. Your sleep window opens in 30 minutes. Dim the lights and avoid screens.';

export const LIGHT_EXPOSURE_MESSAGE =
  'Get outside or near a bright window now. 20 minutes of morning light will help reset your body clock today.';

export async function sendSms(to: string, body: string) {
  const client = getClient();
  return client.messages.create({
    to,
    from: process.env.TWILIO_PHONE_NUMBER!,
    body,
  });
}

export async function sendSleepWindowReminder(to: string) {
  return sendSms(to, SLEEP_WINDOW_MESSAGE);
}

export async function sendLightExposureReminder(to: string) {
  return sendSms(to, LIGHT_EXPOSURE_MESSAGE);
}
