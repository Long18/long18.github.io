export type EmailJsConfig = {
  serviceId: string;
  templateId: string;
  publicKey: string;
};

const LEGACY_SERVICE_ID = 'service_hof5kws';
const LEGACY_TEMPLATE_ID = 'template_o63z3uu';
const LEGACY_PUBLIC_KEY = 'gbVl4O36WE4Wu7zua';

export function readEmailJsConfig(): EmailJsConfig {
  const env = import.meta.env;
  return {
    serviceId: env.VITE_EMAILJS_SERVICE_ID || LEGACY_SERVICE_ID,
    templateId: env.VITE_EMAILJS_TEMPLATE_ID || LEGACY_TEMPLATE_ID,
    publicKey: env.VITE_EMAILJS_PUBLIC_KEY || LEGACY_PUBLIC_KEY,
  };
}