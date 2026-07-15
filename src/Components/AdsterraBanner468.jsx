import { useEffect, useRef } from "react";

/**
 * Adsterra 468x60 Banner
 * Using Iframe isolation to prevent global window.atOptions collision
 */
const AdsterraBanner468 = () => {
    const adRef = useRef(null);

    useEffect(() => {
        if (!adRef.current) return;

        // Prevent duplicate render
        if (adRef.current.childNodes.length > 0) return;

        const iframe = document.createElement('iframe');
        iframe.style.width = '468px';
        iframe.style.height = '60px';
        iframe.style.border = 'none';
        iframe.style.overflow = 'hidden';
        iframe.style.display = 'block';
        iframe.title = "Advertisement";

        adRef.current.appendChild(iframe);

        const adKey = 'ca8faf19d43f83974c13c0459e651b08';
        const content = `
            <!DOCTYPE html>
            <html>
                <head>
                    <style>body { margin: 0; padding: 0; overflow: hidden; display: flex; justify-content: center; align-items: center; min-height: 60px; }</style>
                </head>
                <body>
                    <script type="text/javascript">
                        window.atOptions = {
                            'key' : '${adKey}',
                            'format' : 'iframe',
                            'height' : 60,
                            'width' : 468,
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
        <div className="my-6 flex hidden md:flex flex-col items-center">
            <p className="text-[11px] text-gray-400 text-center mb-1 font-light uppercase tracking-tighter">
                Sponsored
            </p>
            <div
                ref={adRef}
                className="bg-gray-50 border border-gray-100 rounded-lg overflow-hidden shadow-sm"
                style={{ width: "468px", height: "60px" }}
            />
        </div>
    );
};

export default AdsterraBanner468;
