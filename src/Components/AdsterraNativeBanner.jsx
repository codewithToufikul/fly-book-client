import { useEffect, useRef } from "react";

/**
 * Adsterra Native Banner
 * Using Iframe isolation to prevent global script/variable collisions
 */
const AdsterraNativeBanner = () => {
    const adRef = useRef(null);

    useEffect(() => {
        if (!adRef.current) return;

        // Prevent duplicate render
        if (adRef.current.childNodes.length > 0) return;

        const iframe = document.createElement('iframe');
        // Native banners are responsive, so we use full width
        iframe.style.width = '100%';
        iframe.style.height = '100%';
        iframe.style.minHeight = '300px'; // Typical native banner height
        iframe.style.border = 'none';
        iframe.style.overflow = 'hidden';
        iframe.style.display = 'block';
        iframe.title = "Sponsored Content";

        adRef.current.appendChild(iframe);

        const adId = 'f731426d91f60b93156a05b06f102c25';
        const content = `
            <!DOCTYPE html>
            <html>
                <head>
                    <style>
                        body { margin: 0; padding: 0; overflow: hidden; font-family: sans-serif; }
                        #container-${adId} { width: 100% !important; }
                    </style>
                </head>
                <body>
                    <div id="container-${adId}"></div>
                    <script async="async" data-cfasync="false" src="https://pl28619950.effectivegatecpm.com/${adId}/invoke.js"></script>
                </body>
            </html>
        `;

        iframe.srcdoc = content;

        // Cleanup function
        return () => {
            if (adRef.current) {
                adRef.current.innerHTML = '';
            }
        };
    }, []);

    return (
        <div className="my-6 flex justify-center w-full">
            <div className="w-full max-w-[1200px] flex flex-col items-center">
                <p className="text-[11px] text-gray-400 text-center mb-2 font-light uppercase tracking-tighter">
                    Sponsored Content
                </p>
                <div
                    ref={adRef}
                    className="w-full bg-gray-50 border border-gray-100 rounded-xl overflow-hidden shadow-sm min-h-[300px]"
                />
            </div>
        </div>
    );
};

export default AdsterraNativeBanner;
