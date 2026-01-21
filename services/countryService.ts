import {API_URLS} from "@/constants/apiUrls";

export const fetchCountries = async (): Promise<string> => {
    const response = await fetch(API_URLS.COUNTRIES);
    console.log("API hit successfully", API_URLS.COUNTRIES, "with status", response.status);
    if (!response.ok) {
        console.log("API hit successfully", API_URLS.COUNTRIES, "with status", response.status);
        throw new Error("Failed to fetch countries");
    }
    return await response.text();
};
