// Payload pendaftaran newsletter.
export interface LanggananNewsletterInput {
  email: string;
  consent: true;
  source?: string;
}

// Data hasil pendaftaran newsletter.
export interface LanggananNewsletterData {
  subscribed: boolean;
}

// Respons API newsletter.
export interface LanggananNewsletterResponse {
  success: boolean;
  message: string;
  data: LanggananNewsletterData;
}
