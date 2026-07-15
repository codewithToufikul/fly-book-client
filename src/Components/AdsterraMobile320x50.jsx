import { useEffect, useRef } from "react";

/**
 * Adsterra Mobile 320x50 Banner
 * Using Iframe isolation to prevent global window.atOptions collision
 */
const AdsterraMobile320x50 = () => {
    const adRef = useRef(null);

    useEffect(() => {
        if (!adRef.current) return;

        // Prevent duplicate render
        if (adRef.current.childNodes.length > 0) return;

        const iframe = document.createElement('iframe');
        iframe.style.width = '320px';
        iframe.style.height = '50px';
        iframe.style.border = 'none';
        iframe.style.overflow = 'hidden';
        iframe.style.display = 'block';
        iframe.title = "Advertisement";

        adRef.current.appendChild(iframe);

        // Replace with your actual mobile ad key if DIFFERENT from the placeholder
        const adKey = 'YOUR_MOBILE_AD_KEY_HERE';
        const content = `
            <!DOCTYPE html>
            <html>
                <head>
                    <style>body { margin: 0; padding: 0; overflow: hidden; display: flex; justify-content: center; align-items: center; min-height: 50px; }</style>
                </head>
                <body>
                    <script type="text/javascript">
                        window.atOptions = {
                            'key' : '${adKey}',
                            'format' : 'iframe',
                            'height' : 50,
                            'width' : 320,
                            'params' : {}
                        };
                    </script>
                    <script type="text/javascript" src="https://www.highperformanceformat.com/${adKey}/invoke.js"></script>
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
        <div className="w-full flex justify-center my-4 lg:hidden">
            <div className="flex flex-col items-center">
                <p className="text-[11px] text-gray-400 text-center mb-2 font-light uppercase tracking-tighter">
                    Advertisement
                </p>
                <div
                    ref={adRef}
                    className="bg-gray-50 border border-gray-100 rounded-lg overflow-hidden shadow-sm"
                    style={{
                        width: "100%",
                        maxWidth: "320px",
                        height: "50px",
                        minHeight: "50px",
                    }}
                />
            </div>
        </div>
    );
};

export default AdsterraMobile320x50;