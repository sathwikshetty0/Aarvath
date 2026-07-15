import type { FooterData } from '@/types';

export const footerData: FooterData = {
  email: 'hello@aarvath.com',
  socialLinks: [
    {
      platform: 'LinkedIn',
      url: 'https://www.linkedin.com/company/aarvath-mobitech',
    },
    {
      platform: 'GitHub',
      url: 'https://github.com/aarvath-mobitech',
    },
    {
      platform: 'X',
      url: 'https://twitter.com/aarvath',
    },
  ],
  copyrightYear: new Date().getFullYear(),
};
