
import React, { useState, useEffect, useCallback } from 'react';
import { GeneratedWidgetCode, UserLocation } from './types';
import { generateWidgetCode, findPlaces } from './services/geminiService';
import CodeBlock from './components/CodeBlock';
import WidgetPreview from './components/WidgetPreview';
import LoadingIndicator from './components/LoadingIndicator';

type AppStep = 'search' | 'select' | 'display';

interface PlaceSuggestion {
    name: string;
    address: string;
}

const GoogleIcon: React.FC = () => (
    <svg className="w-10 h-10 sm:w-12 sm:h-12 mr-3" viewBox="0 0 48 48">
        <path fill="#4285F4" d="M45.12 24.5c0-1.56-.14-3.09-.4-4.58H24v8.69h11.83c-.52 2.8-2.07 5.15-4.3 6.78v5.6h7.2c4.21-3.88 6.64-9.69 6.64-16.49z"></path>
        <path fill="#34A853" d="M24 46c6.48 0 11.93-2.13 15.89-5.8l-7.2-5.6c-2.11 1.42-4.83 2.28-7.69 2.28-5.88 0-10.86-3.98-12.64-9.31H3.96v5.8C7.92 41.07 15.4 46 24 46z"></path>
        <path fill="#FBBC05" d="M11.36 28.16c-.45-1.34-.7-2.75-.7-4.16s.25-2.82.7-4.16v-5.8H3.96c-1.85 3.68-2.96 7.82-2.96 12.12s1.11 8.44 2.96 12.12l7.4-5.8z"></path>
        <path fill="#EA4335" d="M24 10.13c3.54 0 6.63 1.23 9.12 3.6l6.36-6.36C35.91 3.01 30.48 0 24 0 15.4 0 7.92 4.93 3.96 12.2l7.4 5.8c1.78-5.33 6.76-9.37 12.64-9.37z"></path>
    </svg>
);

const App: React.FC = () => {
    const [place, setPlace] = useState<string>('');
    const [widgetCode, setWidgetCode] = useState<GeneratedWidgetCode | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
    const [step, setStep] = useState<AppStep>('search');
    const [suggestions, setSuggestions] = useState<PlaceSuggestion[] | null>(null);

    // Customization State
    const [textColor, setTextColor] = useState<string>('#FFFFFF');
    const [hasBackground, setHasBackground] = useState<boolean>(true);
    const [backgroundColor, setBackgroundColor] = useState<string>('#1F2937');


    useEffect(() => {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setUserLocation({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                    });
                },
                (error) => {
                    console.warn("Could not get user location:", error.message);
                }
            );
        }
    }, []);

    const handleFindPlaces = useCallback(async () => {
        if (!place.trim()) {
            setError("Please enter a place name.");
            return;
        }

        setLoading(true);
        setError(null);
        setWidgetCode(null);
        setSuggestions(null);

        try {
            const results = await findPlaces(place, userLocation);
            if (results.length === 0) {
                setError("No places found matching your query. Please try a more specific name.");
                setStep('search');
            } else if (results.length === 1) {
                await handleGenerateWidget(`${results[0].name}, ${results[0].address}`);
            } else {
                setSuggestions(results);
                setStep('select');
            }
        } catch (e: any) {
            setError(e.message || "An unknown error occurred.");
            setStep('search');
        } finally {
            setLoading(false);
        }
    }, [place, userLocation]);

    const handleGenerateWidget = useCallback(async (selectedPlace: string) => {
        setLoading(true);
        setError(null);
        setStep('search');
        setSuggestions(null);

        try {
            const result = await generateWidgetCode(selectedPlace, userLocation, {
                textColor,
                hasBackground,
                backgroundColor,
            });
            setWidgetCode(result);
            setStep('display');
        } catch (e: any) {
            setError(e.message || "An unknown error occurred.");
            setStep('search');
        } finally {
            setLoading(false);
        }
    }, [userLocation, textColor, hasBackground, backgroundColor]);
    
    const handleReset = () => {
        setPlace('');
        setWidgetCode(null);
        setError(null);
        setSuggestions(null);
        setStep('search');
    }

    const finalJsCode = widgetCode ? `
// 1. Deploy the "Serverless Backend" code to a cloud provider (e.g., Google Cloud Functions).
// 2. Get your deployed function's URL.
// 3. Replace 'YOUR_SERVERLESS_FUNCTION_URL' below with your URL.

const serverlessUrl = 'YOUR_SERVERLESS_FUNCTION_URL'; // <-- IMPORTANT: REPLACE THIS
const placeId = '${widgetCode.placeId}';

// This is the JS code generated for your widget.
${widgetCode.widgetJS}

// The initial data is used to display the widget immediately while fresh data is fetched.
const initialData = {
  reviewCount: ${widgetCode.reviewCount},
  averageRating: ${widgetCode.averageRating}
};

// Initialize the widget as soon as the page loads.
document.addEventListener('DOMContentLoaded', () => {
  // Populate with initial data
  if (typeof initReviewWidget === 'function') {
    initReviewWidget(initialData);
  }
  // Fetch and display live data
  if (typeof fetchReviewData === 'function') {
    fetchReviewData(serverlessUrl, placeId);
  }
});`
        : '';

    const renderContent = () => {
        if (loading) {
            return <LoadingIndicator />;
        }
        
        if (step === 'select' && suggestions) {
            return (
                 <div className="animate-fade-in space-y-3">
                    <h3 className="text-center text-lg font-semibold text-gray-300">Which place did you mean?</h3>
                    {suggestions.map((s, i) => (
                        <button 
                            key={i}
                            onClick={() => handleGenerateWidget(`${s.name}, ${s.address}`)}
                            className="w-full text-left p-4 bg-gray-700/50 hover:bg-indigo-600/70 rounded-lg transition-all duration-200 border border-gray-600 hover:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                            <p className="font-bold text-white">{s.name}</p>
                            <p className="text-sm text-gray-400">{s.address}</p>
                        </button>
                    ))}
                     <button onClick={handleReset} className="w-full mt-4 text-center py-2 text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">
                        Search Again
                    </button>
                </div>
            );
        }

        return (
            <div>
                 <div className="relative flex items-center w-full shadow-lg">
                    <input
                        type="text"
                        value={place}
                        onChange={(e) => setPlace(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && !loading && handleFindPlaces()}
                        placeholder="e.g., 'Eiffel Tower, Paris'"
                        className="w-full bg-gray-900/50 text-white placeholder-gray-500 border-2 border-r-0 border-gray-600 rounded-l-full pl-6 pr-4 py-4 text-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all duration-200"
                        disabled={loading}
                    />
                    <button
                        onClick={handleFindPlaces}
                        disabled={loading}
                        className="px-6 sm:px-8 py-4 font-bold text-white bg-indigo-600 rounded-r-full hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 disabled:scale-100 border-2 border-indigo-600 hover:border-indigo-500 -ml-px flex-shrink-0"
                    >
                        Find
                    </button>
                </div>
                
                {/* Customization Options */}
                <div className="mt-6 p-4 bg-gray-900/30 rounded-lg border border-gray-700">
                    <h4 className="text-sm font-semibold text-center text-gray-400 mb-4 uppercase tracking-wider">Customization Options</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-4 items-center justify-items-center sm:justify-items-start">
                        <div className="flex items-center space-x-3">
                            <label htmlFor="textColor" className="text-sm font-medium text-gray-300">Text</label>
                            <input 
                                id="textColor" 
                                type="color" 
                                value={textColor} 
                                onChange={(e) => setTextColor(e.target.value)} 
                                className="w-9 h-9 p-0.5 bg-transparent border-2 border-gray-600 rounded-md cursor-pointer"
                            />
                        </div>
                        <div className="flex items-center space-x-3">
                             <input 
                                id="hasBackground" 
                                type="checkbox" 
                                checked={hasBackground} 
                                onChange={(e) => setHasBackground(e.target.checked)} 
                                className="w-5 h-5 text-indigo-500 bg-gray-700 border-gray-600 rounded focus:ring-indigo-500 focus:ring-offset-gray-800"
                            />
                            <label htmlFor="hasBackground" className="text-sm font-medium text-gray-300">Background</label>
                        </div>
                         <div className={`flex items-center space-x-3 transition-opacity duration-300 ${hasBackground ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
                            <label htmlFor="backgroundColor" className="text-sm font-medium text-gray-300">Color</label>
                            <input 
                                id="backgroundColor" 
                                type="color" 
                                value={backgroundColor} 
                                onChange={(e) => setBackgroundColor(e.target.value)} 
                                disabled={!hasBackground}
                                className="w-9 h-9 p-0.5 bg-transparent border-2 border-gray-600 rounded-md cursor-pointer"
                            />
                        </div>
                    </div>
                </div>

                {userLocation === null && <p className="text-xs text-center mt-3 text-gray-500">Allow location access for more accurate local results.</p>}
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-indigo-900 font-sans p-4 sm:p-6 lg:p-8">
            <div className="max-w-4xl mx-auto">
                <header className="text-center my-8 flex items-center justify-center">
                    <GoogleIcon />
                    <div>
                        <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">
                            Review Widget Generator
                        </h1>
                        <p className="mt-2 text-lg text-gray-400">
                            Powered by Google Maps & Gemini
                        </p>
                    </div>
                </header>

                <main className="bg-gray-800/50 backdrop-blur-sm p-6 sm:p-8 rounded-2xl shadow-2xl border border-gray-700 min-h-[150px]">
                     {renderContent()}
                     {error && !loading && (
                        <div className="mt-6 p-4 bg-red-900/50 border border-red-700 text-red-300 rounded-lg text-center animate-fade-in">
                            {error}
                        </div>
                    )}
                </main>

                {step === 'display' && widgetCode && (
                    <div className="mt-10 animate-fade-in">
                        <WidgetPreview
                            html={widgetCode.widgetHTML}
                            css={widgetCode.widgetCSS}
                            js={finalJsCode}
                            hasBackground={hasBackground}
                        />
                         <div className="text-center my-8 p-6 bg-indigo-900/30 rounded-lg border border-indigo-700">
                            <h2 className="text-2xl font-bold text-gray-200">How to Enable Live Data</h2>
                            <p className="text-gray-400 mt-2 max-w-2xl mx-auto">
                                Your widget is ready to display live data from Google Maps. To enable daily updates, you'll need to deploy the provided serverless backend code.
                            </p>
                            <ol className="text-left list-decimal list-inside mt-4 inline-block text-gray-300 space-y-2">
                                <li>Deploy the <strong>Serverless Backend (Node.js)</strong> code to a cloud provider like Google Cloud Functions.</li>
                                <li>Set the required environment variables for your Google Maps API Key.</li>
                                <li>Copy the deployed function's URL.</li>
                                <li>In the <strong>JavaScript</strong> code, replace the placeholder <code>'YOUR_SERVERLESS_FUNCTION_URL'</code> with your URL.</li>
                            </ol>
                        </div>
                        <div className="grid md:grid-cols-1 lg:grid-cols-2 gap-6 mt-2">
                            <CodeBlock title="HTML" code={widgetCode.widgetHTML} language="html" />
                            <CodeBlock title="CSS" code={widgetCode.widgetCSS} language="css" />
                            <CodeBlock title="JavaScript" code={finalJsCode} language="javascript" />
                            <div className="lg:col-span-2">
                                <CodeBlock title="Serverless Backend (Node.js)" code={widgetCode.serverlessFunctionJS} language="javascript" />
                            </div>
                        </div>
                        <div className="text-center mt-8">
                             <button onClick={handleReset} className="px-8 py-3 font-bold text-white bg-indigo-600 rounded-full hover:bg-indigo-500 transition-all duration-300 transform hover:scale-105">
                                Create Another Widget
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default App;
