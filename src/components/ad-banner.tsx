
'use client';

import { useEffect } from 'react';

interface AdBannerProps {
  // Add props here if you need to pass different ad codes, e.g., adSlotId
}

export function AdBanner({}: AdBannerProps) {
  useEffect(() => {
    // This is a common pattern for ad scripts that need to re-initialize
    // when the component mounts, especially in single-page apps.
    // Adsterra might have a specific function to call here.
    // For now, we'll assume the script handles its own loading.
    try {
      // If Adsterra provides a function to re-load ads in a specific container,
      // you would call it here. For example: (window as any).adsterra?.reload();
    } catch (e) {
      console.error('Ad script error:', e);
    }
  }, []);

  return (
    <div className="my-8 flex justify-center items-center text-center w-full">
      {/* 
        ======================================================================
        PASTE YOUR ADSTERRA 300x250 BANNER CODE HERE
        
        Replace the placeholder content below with the ad script or HTML
        provided by Adsterra for your banner.
        
        It might look something like this:
        <div class="ad-container">
          <script type="text/javascript">
            // Adsterra script content
          </script>
        </div>
        ======================================================================
      */}
      <div className="w-[300px] h-[250px] bg-muted/50 border border-dashed rounded-lg flex flex-col justify-center items-center">
        <p className="text-sm text-muted-foreground">300x250 Ad Banner</p>
        <p className="text-xs text-muted-foreground mt-1">Your Adsterra ad will be displayed here.</p>
      </div>
    </div>
  );
}
