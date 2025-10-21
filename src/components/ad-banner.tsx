
'use client';

import { useEffect } from 'react';

// Define the type for the props the component will accept
interface AdBannerProps {
  'data-ad-client': string;
  'data-ad-slot': string;
  className?: string;
  style?: React.CSSProperties;
}

declare global {
  interface Window {
    adsbygoogle: any[];
  }
}

export const AdBanner: React.FC<AdBannerProps> = ({ className, style, ...props }) => {
  useEffect(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      console.error('AdSense error:', err);
    }
  }, []);

  return (
    <div className={className} style={{ width: '300px', height: '250px', ...style }}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        {...props}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
};
