import { useQuery } from "@tanstack/react-query";
import usePublicAxios from "./usePublicAxios";

const useChannels = () => {
    const axiosPublic = usePublicAxios();

    const { data: channels = [], isLoading, refetch } = useQuery({
        queryKey: ["channels"],
        queryFn: async () => {
            const res = await axiosPublic.get("/api/channels");
            return Array.isArray(res.data) ? res.data : res.data.channels || [];
        },
    });

    return { channels, isLoading, refetch };
};

export default useChannels;
