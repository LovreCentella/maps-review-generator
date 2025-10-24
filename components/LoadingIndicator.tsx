import React, { useState, useEffect } from 'react';

const messages = [
  "Contacting our digital cartographer...",
  "Querying Google Maps for the latest data...",
  "Briefing our AI designer on your request...",
  "Generating responsive HTML...",
  "Styling with modern CSS...",
  "Adding interactive JavaScript...",
  "Assembling the final widget...",
  "Polishing the pixels..."
];

const LoadingIndicator: React.FC = () => {
  const [message, setMessage] = useState(messages[0]);

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % messages.length;
      setMessage(messages[index]);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center animate-fade-in my-8">
      <div className="relative w-24 h-24">
        <div className="absolute inset-0 bg-indigo-500 rounded-full animate-ping opacity-50"></div>
        <div className="relative flex items-center justify-center w-full h-full bg-indigo-600 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
            </svg>
        </div>
      </div>
      <p className="mt-6 text-lg font-semibold text-indigo-300 transition-opacity duration-500">{message}</p>
    </div>
  );
};

export default LoadingIndicator;
