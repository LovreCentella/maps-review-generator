
import React, { useState } from 'react';

interface CodeBlockProps {
  title: string;
  code: string;
  language: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ title, code, language }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden my-4">
      <div className="flex justify-between items-center p-3 bg-gray-700/50">
        <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">{title}</h3>
        <button
          onClick={handleCopy}
          className="px-3 py-1 text-xs font-medium rounded-md transition-colors duration-200 bg-gray-600 hover:bg-indigo-500 text-white"
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="p-4 text-sm text-gray-200 overflow-x-auto">
        <code className={`language-${language}`}>{code}</code>
      </pre>
    </div>
  );
};

export default CodeBlock;
