import { useEffect } from "react";

const AdsterraSocialBar = () => {
    useEffect(() => {
        // prevent duplicate load
        if (document.getElementById("adsterra-socialbar")) return;

        const script = document.createElement("script");
        script.id = "adsterra-socialbar";
        script.src =
            "https://pl28620397.effectivegatecpm.com/19/79/4a/19794a8b6ad1988cf950523e407df1e3.js";
        script.async = true;
        script.setAttribute("data-cfasync", "false");

        document.body.appendChild(script);
    }, []);

    return null;
};

export default AdsterraSocialBar;
