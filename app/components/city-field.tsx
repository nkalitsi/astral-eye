'use client'

import { OPEN_METEO_API_URL } from "../config";
import { useEffect, useState } from "react";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox";

type CityProp = {
    id: number,
    name: string,
    region?: string,
    country: string,
    lat: number,
    long: number,
    timezone: string
}

type OpenMeteoCity = {
    id: number,
    name: string,
    admin1?: string,
    country: string,
    latitude: number,
    longitude: number,
    timezone: string
}

type OpenMeteoResponse = { results?: OpenMeteoCity[] };

function mapCityObject(res: OpenMeteoResponse): CityProp[] {
    return (res.results ?? []).map((r)=>(
        {
            id: r.id,
            name: r.name,
            region: r.admin1,
            country: r.country,
            lat: r.latitude,
            long: r.longitude,
            timezone: r.timezone
        }
    ));
}

async function searchCity(loc: string, signal: AbortSignal): Promise<CityProp[]> {
    try{
        const res = await fetch(`${OPEN_METEO_API_URL}?name=${encodeURIComponent(loc)}&count=10`, { signal });
        if(!res.ok) return [];
        const data: OpenMeteoResponse = await res.json();
        return mapCityObject(data);
    }
    catch(err){
        if (!signal.aborted) console.log(err);
        return [];
    }
}

function cityLabel(city: CityProp) {
    return [city.name, city.region, city.country].filter(Boolean).join(", ");
}

export function CityField(){
    const [query, setQuery] = useState("");
    const [cityList, setCityList] = useState<CityProp[]>([]);
    const [selected, setSelected] = useState<CityProp | null>(null);

    useEffect(()=>{
        const search = query.trim();
        if (search.length < 2) return;

        if (selected && search === cityLabel(selected)) return;

        const controller = new AbortController();
        const id = setTimeout(async ()=>{
            const cities = await searchCity(search, controller.signal);
            if (!controller.signal.aborted) setCityList(cities);
        }, 600);

        return () => {
            clearTimeout(id);
            controller.abort();
        };
    }, [query, selected]);

    function handleInputChange(inputText: string) {
        setQuery(inputText);
        if (inputText.trim().length < 2) setCityList([]);
    }

    return(
        <>
        <Combobox
            items={cityList}
            filter={null}
            value={selected}
            onValueChange={setSelected}
            onInputValueChange={handleInputChange}
            itemToStringLabel={cityLabel}
            isItemEqualToValue={(a, b)=> a.id === b.id}
        >
            <ComboboxInput placeholder="Type city and select" showTrigger={false} showClear />
            <ComboboxContent>
                <ComboboxEmpty>
                    {query.trim().length < 2 ? "Type at least 2 letters" : "No cities found"}
                </ComboboxEmpty>
                <ComboboxList>
                    {(city: CityProp) => (
                        <ComboboxItem key={city.id} value={city}>
                            {cityLabel(city)}
                        </ComboboxItem>
                    )}
                </ComboboxList>
            </ComboboxContent>
        </Combobox>

        <input type="hidden" name="city" value={selected ? cityLabel(selected) : ""} />
        <input type="hidden" name="lat" value={selected?.lat ?? ""} />
        <input type="hidden" name="lon" value={selected?.long ?? ""} />
        <input type="hidden" name="timezone" value={selected?.timezone ?? ""} />
        </>
    );
}
