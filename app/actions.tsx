'use server'

import { ASTRO_API_URL, FREE_ASTRO_API_URL } from "./config";

export async function generateChart(form: FormData){

    console.log("generate chart: ", form);

    const name = form.get('firstName');
    const date = getString('birthDay').split('-');
    const time = getString('birthTime').split(":");
    const latt = Number(getString('lat'));
    const long = Number(getString('lon'));


    function getString(key: string){
        const val = form.get(key);
        if (typeof val  === 'string'){
            return val;
        }
        else throw new Error("Invalid type submitted to form, key: " + key)

    }


    const body = {
        name: form.get('firstName'),
        year: Number(date[0]),
        month: Number(date[1]),
        day: Number(date[2]), 
        time_known: true,
        hour: Number(time[0]),
        minute: Number(time[1]),
        lat: latt,
        lng: long,
    }

    const apiKey = process.env.FREE_ASTRO_KEY;
    if (!apiKey) throw new Error("FREE_ASTRO_KEY is not set in .env.local");
    if (!FREE_ASTRO_API_URL) throw new Error("FREE_ASTRO_API_URL is not set in .env.local");

    const res = await fetch(FREE_ASTRO_API_URL, {
        method: "POST",
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey
        },
        body: JSON.stringify(body)
    } )

    

    return;
}