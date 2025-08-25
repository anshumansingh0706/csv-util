'use client';

import { useState } from 'react';

export default function Home() {
  const [jsonInput, setJsonInput] = useState('');
  const [csvOutput, setCsvOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const flattenObject = (obj, prefix = '') => {
    const flattened = {};
    
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const newKey = prefix ? `${prefix}.${key}` : key;
        
        if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
          Object.assign(flattened, flattenObject(obj[key], newKey));
        } else {
          flattened[newKey] = obj[key];
        }
      }
    }
    
    return flattened;
  };

  const jsonToCsv = (jsonData) => {
    try {
      const parsed = JSON.parse(jsonData);
      const flattened = flattenObject(parsed);
      
      let csv = 'key,value\n';
      
      for (const [key, value] of Object.entries(flattened)) {
        // Escape quotes in the value and wrap in quotes if it contains commas or quotes
        let escapedValue = String(value).replace(/"/g, '""');
        if (escapedValue.includes(',') || escapedValue.includes('"') || escapedValue.includes('\n')) {
          escapedValue = `"${escapedValue}"`;
        }
        csv += `${key},${escapedValue}\n`;
      }
      
      return csv;
    } catch (err) {
      throw new Error('Invalid JSON format');
    }
  };

  const handleConvert = () => {
    setError('');
    setCopied(false);
    
    if (!jsonInput.trim()) {
      setError('Please enter some JSON data');
      return;
    }
    
    try {
      const csv = jsonToCsv(jsonInput);
      setCsvOutput(csv);
    } catch (err) {
      setError(err.message);
      setCsvOutput('');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(csvOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleClear = () => {
    setJsonInput('');
    setCsvOutput('');
    setError('');
    setCopied(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <a href='/csvToJson'>CSV To JSON</a>
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">JSON to CSV Converter</h1>
          <p className="text-gray-600">Paste your JSON data and get a flattened CSV output</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* JSON Input */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">JSON Input</h2>
            <textarea
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder="Paste your JSON here..."
              className="w-full h-96 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm resize-none"
            />
            
            <div className="flex gap-3 mt-4">
              <button
                onClick={handleConvert}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Convert to CSV
              </button>
              <button
                onClick={handleClear}
                className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium"
              >
                Clear
              </button>
            </div>

            {error && (
              <div className="mt-4 p-3 bg-red-100 border border-red-300 rounded-lg text-red-700">
                {error}
              </div>
            )}
          </div>

          {/* CSV Output */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-800">CSV Output</h2>
              {csvOutput && (
                <button
                  onClick={handleCopy}
                  className={`px-4 py-2 rounded-lg transition-colors font-medium ${
                    copied 
                      ? 'bg-green-600 text-white' 
                      : 'bg-gray-600 text-white hover:bg-gray-700'
                  }`}
                >
                  {copied ? 'Copied!' : 'Copy CSV'}
                </button>
              )}
            </div>
            
            <textarea
              value={csvOutput}
              readOnly
              placeholder="CSV output will appear here..."
              className="w-full h-96 p-4 border border-gray-300 rounded-lg bg-gray-50 font-mono text-sm resize-none"
            />
            
            {csvOutput && (
              <div className="mt-4 text-sm text-gray-600">
                Generated {csvOutput.split('\n').length - 1} rows
              </div>
            )}
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-3 text-gray-800">How to use:</h3>
          <ol className="list-decimal list-inside space-y-2 text-gray-600">
            <li>Paste your JSON data in the input area on the left</li>
            <li>Click "Convert to CSV" to generate the flattened CSV</li>
            <li>Copy the CSV output and use it in your spreadsheet application</li>
            <li>Nested objects are flattened using dot notation (e.g., "sidebar.home")</li>
          </ol>
        </div>
      </div>
    </div>
  );
}