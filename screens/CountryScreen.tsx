import {useEffect, useState} from "react";
import {ActivityIndicator, StyleSheet, Text, View} from "react-native";
import {fetchCountries} from "@/services/countryService";
import { decryptJs } from "@/security/crypto.web.js";

export default function CountryScreen() {
    const [countries, setCountries] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        loadCountries();
    }, []);

    const loadCountries = async () => {
        try {
            const data = await fetchCountries();
            setCountries(await decryptJs(data));
            // setCountries(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large"/>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text>{countries}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
});
