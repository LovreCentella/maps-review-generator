
import React from 'react';

interface WidgetPreviewProps {
  html: string;
  css: string;
  js: string;
  hasBackground: boolean;
}

const WidgetPreview: React.FC<WidgetPreviewProps> = ({ html, css, js, hasBackground }) => {
  const bodyStyle = `
    margin: 0; 
    padding: 1rem; 
    display: flex; 
    justify-content: center; 
    align-items: center; 
    min-height: 100vh; 
    font-family: sans-serif; 
    background-color: ${hasBackground ? '#f0f2f5' : 'transparent'};
  `;

  const srcDoc = `
    <html>
      <head>
        <style>${css}</style>
      </head>
      <body style="${bodyStyle.replace(/\n/g, ' ')}">
        ${html}
        <script>${js}</script>
      </body>
    </html>
  `;

  const previewContainerClasses = `
    rounded-xl shadow-2xl overflow-hidden 
    transform transition-all hover:scale-[1.02] duration-300 
    border border-gray-700
    ${hasBackground ? 'bg-white' : 'bg-transparent'}
  `;

  return (
    <div className="my-6">
      <h2 className="text-2xl font-bold text-center text-gray-200 mb-2">Your Generated Widget</h2>
      <p className="text-center text-gray-400 mb-4">This is a live preview of how the widget will look on a website.</p>
      <div className={previewContainerClasses}>
        <iframe
          srcDoc={srcDoc}
          title="Widget Preview"
          sandbox="allow-scripts"
          className="w-full h-48 border-0"
        />
      </div>
    </div>
  );
};

export default WidgetPreview;
