import { useEffect, useRef } from "react";

/**
 * Adsterra 300x250 Banner
 * Using Iframe isolation to prevent global window.atOptions collision
 */
const AdsterraBanner300 = () => {
    const adRef = useRef(null);

    useEffect(() => {
        if (!adRef.current) return;

        // Prevent duplicate render
        if (adRef.current.childNodes.length > 0) return;

        // Added 1.5s delay to prioritize main content loading
        const timer = setTimeout(() => {
            if (!adRef.current) return;

            const iframe = document.createElement('iframe');
            iframe.style.width = '300px';
            iframe.style.height = '250px';
            iframe.style.border = 'none';
            iframe.style.overflow = 'hidden';
            iframe.style.display = 'block';
            iframe.title = "Advertisement";

            adRef.current.appendChild(iframe);

            const adKey = 'b79f4656c98401facbc454c21bd23d88';
            const content = `
                <!DOCTYPE html>
                <html>
                    <head>
                        <style>body { margin: 0; padding: 0; overflow: hidden; display: flex; justify-content: center; align-items: center; min-height: 250px; }</style>
                    </head>
                    <body>
                        <script type="text/javascript">
                            window.atOptions = {
                                'key' : '${adKey}',
                                'format' : 'iframe',
                                'height' : 250,
                                'width' : 300,
                                'params' : {}
                            };
                        </script>
                        <script type="text/javascript" src="https://www.highperformanceformat.com/${adKey}/invoke.js"></script>
                    </body>
                </html>
            `;

            iframe.srcdoc = content;
        }, 1500);

        // Cleanup function
        return () => {
            clearTimeout(timer);
            if (adRef.current) {
                adRef.current.innerHTML = '';
            }
        };
    }, []);

    return (
        <div className="my-6 flex justify-center items-center">
            <div className="flex flex-col items-center">
                <p className="text-[11px] text-gray-400 text-center mb-2 font-light uppercase tracking-tighter">
                    Advertisement
                </p>
                <div
                    ref={adRef}
                    className="bg-gray-50 border border-gray-100 rounded-lg overflow-hidden shadow-sm"
                    style={{
                        width: "300px",
                        height: "250px",
                        minWidth: "300px",
                        minHeight: "250px"
                    }}
                />
            </div>
        </div>
    );
};

export default AdsterraBanner300;