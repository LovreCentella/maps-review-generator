
import { GoogleGenAI } from "@google/genai";
import { UserLocation, GeneratedWidgetCode } from '../types';

// IMPORTANT: The API key is injected from the environment. Do not expose it in the code.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

interface PlaceSuggestion {
    name: string;
    address: string;
}

export interface WidgetCustomization {
    textColor: string;
    hasBackground: boolean;
    backgroundColor: string;
}

export async function findPlaces(place: string, location: UserLocation | null): Promise<PlaceSuggestion[]> {
    const prompt = `
      You are a helpful assistant that uses Google Maps data. A user is searching for "${place}".
      Given the user's approximate location, provide a list of up to 5 relevant places that match this query.
      For each place, provide its common name and full address.

      IMPORTANT: Structure your entire response as a single, raw JSON object without any surrounding markdown formatting (like \`\`\`json).
      The JSON object must have a single key "suggestions" which is an array of objects. Each object in the array must have these exact keys: "name" (string) and "address" (string).
      If no places are found, return an empty array for "suggestions".
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{ googleMaps: {} }],
                toolConfig: location ? {
                    retrievalConfig: {
                        latLng: {
                            latitude: location.latitude,
                            longitude: location.longitude
                        }
                    }
                } : undefined,
            },
        });

        const text = response.text;
        const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsedJson = JSON.parse(cleanedText);

        if (parsedJson && Array.isArray(parsedJson.suggestions)) {
            return parsedJson.suggestions;
        }

        throw new Error("Invalid data structure for suggestions received from API.");

    } catch (error) {
        console.error("Error finding places:", error);
        throw new Error("Failed to find places. Please refine your search.");
    }
}


export async function generateWidgetCode(place: string, location: UserLocation | null, customization: WidgetCustomization): Promise<GeneratedWidgetCode> {
    const prompt = `
      You are an expert full-stack developer specializing in Google Cloud and Google Maps APIs. Your task is to generate the complete code for a self-contained, customizable, and dynamically updating Google Maps review widget for "${place}".

      First, use your Google Maps tool to find the most accurate and up-to-date data for "${place}", including: total number of reviews, average star rating, and the unique Google Place ID.

      Second, generate the code for the widget and its backend.

      IMPORTANT: Structure your entire response as a single, raw JSON object without any surrounding markdown formatting (like \`\`\`json). The JSON object must have these exact keys: "reviewCount" (number), "averageRating" (number), "placeId" (string), "widgetHTML" (string), "widgetCSS" (string), "widgetJS" (string), and "serverlessFunctionJS" (string).

      - **placeId**: The unique Google Place ID for "${place}".
      - **widgetHTML**: The HTML structure for a single, horizontal row widget. It must have elements with specific IDs (e.g., 'rating-value', 'review-count', 'star-rating-container') for easy DOM manipulation. The layout, left to right, must be: Google logo, average rating number, visual stars, and total reviews in parentheses.
      - **widgetCSS**: All CSS for layout, stars (use gradients for partial stars), and user customizations.
        - CRITICAL: The main container must have 'width: fit-content;' or 'display: inline-block;' so its background size fits the content.
        - Text Color: "${customization.textColor}".
        - Background: ${customization.hasBackground ? `Solid color "${customization.backgroundColor}" with a subtle shadow and rounded corners.` : `'transparent' with no shadow or border.`}
      - **widgetJS**: Client-side JavaScript containing two distinct functions:
        1. \`initReviewWidget(data)\`: Takes an object \`data\` with \`reviewCount\` and \`averageRating\` keys and populates the widget's HTML elements.
        2. \`fetchReviewData(url, placeId)\`: Takes a \`url\` string and a \`placeId\` string. It should construct the final URL (e.g., \`\${url}?placeId=\${placeId}\`), perform a 'fetch' GET request, parse the JSON response, and then call 'initReviewWidget' with the new data. Include basic error handling for the fetch call.
        Provide ONLY these two functions.
      - **serverlessFunctionJS**: Code for a complete, production-ready Node.js Google Cloud Function. It must:
        1. Be an HTTP-triggered function.
        2. Handle CORS to be callable from any website.
        3. Read the Google Place ID from a query parameter.
        4. Use the Node.js Google Maps Services Client ('@googlemaps/google-maps-services-js') to call the Places API Details endpoint, fetching 'rating' and 'user_ratings_total' fields.
        5. Read the Google Maps API Key from an environment variable ('GOOGLE_MAPS_API_KEY') for security. DO NOT hardcode the key.
        6. Return the fetched data as a JSON response.
        7. Include comments explaining how to deploy and set the environment variable.
        8. Include a sample package.json as a comment.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{ googleMaps: {} }],
                toolConfig: location ? {
                    retrievalConfig: {
                        latLng: {
                            latitude: location.latitude,
                            longitude: location.longitude
                        }
                    }
                } : undefined,
            },
        });
        
        const text = response.text;
        const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsedJson = JSON.parse(cleanedText);

        if (
          typeof parsedJson.reviewCount !== 'number' ||
          typeof parsedJson.averageRating !== 'number' ||
          typeof parsedJson.placeId !== 'string' ||
          typeof parsedJson.widgetHTML !== 'string' ||
          typeof parsedJson.widgetCSS !== 'string' ||
          typeof parsedJson.widgetJS !== 'string' ||
          typeof parsedJson.serverlessFunctionJS !== 'string'
        ) {
          throw new Error("Invalid data structure received from API.");
        }
        
        return parsedJson as GeneratedWidgetCode;

    } catch (error) {
        console.error("Error generating widget code:", error);
        throw new Error("Failed to generate widget code. Please check your input and try again.");
    }
}
