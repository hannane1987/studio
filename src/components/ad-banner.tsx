'use client';

import { useEffect } from 'react';

declare global {
    interface Window {
        adsbygoogle?: any[];
    }
}

export function AdBanner() {
  useEffect(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      console.error('AdSense error:', e);
    }
  }, []);

  return (
    <div className="my-8 flex justify-center items-center text-center w-full">
      {/* 
        ======================================================================
        PASTE YOUR GOOGLE ADSENSE DISPLAY AD UNIT CODE HERE
        
        Replace the placeholder content below with the ad code snippet
        provided by Google AdSense for your Display Ad unit.
        
        It will look like this:
        <ins class="adsbygoogle"
             style={{ display: 'block' }}
             data-ad-client="ca-pub-..."
             data-ad-slot="..."
             data-ad-format="auto"
             data-full-width-responsive="true"></ins>
        ======================================================================
      */}
      <div className="w-[300px] h-[250px] bg-muted/50 border border-dashed rounded-lg flex flex-col justify-center items-center">
        <p className="text-sm text-muted-foreground">300x250 Ad Unit</p>
        <p className="text-xs text-muted-foreground mt-1">Your AdSense ad will be displayed here.</p>
      </div>
    </div>
  );
}
