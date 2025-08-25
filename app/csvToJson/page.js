'use client'
import React, { useState } from 'react';
import { Upload, Download, FileText, Code, Check, AlertCircle } from 'lucide-react';
import Papa from 'papaparse';

const CSVToJSONConverter = () => {
  const [csvFile, setCsvFile] = useState(null);
  const [jsonOutput, setJsonOutput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [conversionType, setConversionType] = useState('nested'); // 'nested' or 'flat'

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type === 'text/csv') {
      setCsvFile(file);
      setError('');
      setSuccess('');
      setJsonOutput('');
    } else {
      setError('Please upload a valid CSV file');
      setCsvFile(null);
    }
  };

  const createNestedJSON = (data) => {
    const result = {};
    
    data.forEach(row => {
      const keyPath = row.key?.trim();
      const value = row.value?.trim();
      
      if (!keyPath || value === undefined) return;
      
      // Split the key path by dots to create nested structure
      const keys = keyPath.split('.');
      let current = result;
      
      // Navigate/create the nested structure
      for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        if (!current[key]) {
          current[key] = {};
        }
        current = current[key];
      }
      
      // Set the final value
      const finalKey = keys[keys.length - 1];
      current[finalKey] = value;
    });
    
    return result;
  };

  const createFlatJSON = (data) => {
    const result = {};
    data.forEach(row => {
      const key = row.key?.trim();
      const value = row.value?.trim();
      
      if (!key || value === undefined) return;
      
      result[key] = value;
    });
    return result;
  };

  const convertCSVToJSON = async () => {
    if (!csvFile) {
      setError('Please upload a CSV file first');
      return;
    }

    setIsProcessing(true);
    setError('');
    setSuccess('');

    try {
      const fileContent = await csvFile.text();
      
      Papa.parse(fileContent, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: false,
        delimiter: ',',
        complete: (results) => {
          try {
            if (results.errors.length > 0) {
              throw new Error('CSV parsing errors: ' + results.errors.map(e => e.message).join(', '));
            }

            const data = results.data.filter(row => 
              row.key && row.value !== undefined && row.value !== ''
            );

            if (data.length === 0) {
              throw new Error('No valid data found. Please ensure your CSV has "key" and "value" columns.');
            }

            let jsonResult;
            if (conversionType === 'nested') {
              jsonResult = createNestedJSON(data);
            } else {
              jsonResult = createFlatJSON(data);
            }

            const formattedJSON = JSON.stringify(jsonResult, null, 2);
            setJsonOutput(formattedJSON);
            setSuccess(`Successfully converted ${data.length} rows to JSON!`);
          } catch (err) {
            setError('Error processing CSV: ' + err.message);
          } finally {
            setIsProcessing(false);
          }
        },
        error: (error) => {
          setError('Error reading CSV file: ' + error.message);
          setIsProcessing(false);
        }
      });
    } catch (err) {
      setError('Error reading file: ' + err.message);
      setIsProcessing(false);
    }
  };

  const downloadJSON = () => {
    if (!jsonOutput) return;
    
    const blob = new Blob([jsonOutput], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `converted-${conversionType}-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(jsonOutput);
    setSuccess('JSON copied to clipboard!');
    setTimeout(() => setSuccess(''), 3000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <FileText className="h-12 w-12 text-blue-600 mr-3" />
            <Code className="h-12 w-12 text-indigo-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">CSV to JSON Converter</h1>
          <p className="text-lg text-gray-600">Upload your CSV file and convert it to perfectly structured JSON</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
              <Upload className="h-6 w-6 mr-2 text-blue-600" />
              Upload CSV File
            </h2>

            {/* Conversion Type Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Conversion Type:
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="nested"
                    checked={conversionType === 'nested'}
                    onChange={(e) => setConversionType(e.target.value)}
                    className="mr-2 text-blue-600"
                  />
                  <span className="text-sm">Nested JSON (Recommended)</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="flat"
                    checked={conversionType === 'flat'}
                    onChange={(e) => setConversionType(e.target.value)}
                    className="mr-2 text-blue-600"
                  />
                  <span className="text-sm">Flat JSON</span>
                </label>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {conversionType === 'nested' 
                  ? 'Creates organized nested structure from dot notation (sidebar.home → sidebar: { home: "Value" })' 
                  : 'Keeps original key-value pairs (sidebar.home → "sidebar.home": "Value")'
                }
              </p>
            </div>

            {/* File Upload */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="hidden"
                id="csv-upload"
              />
              <label htmlFor="csv-upload" className="cursor-pointer">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-700 mb-2">
                  {csvFile ? csvFile.name : 'Click to upload CSV file'}
                </p>
                <p className="text-sm text-gray-500">
                  Expected format: Section, Key, Value columns
                </p>
              </label>
            </div>

            {/* Convert Button */}
            <button
              onClick={convertCSVToJSON}
              disabled={!csvFile || isProcessing}
              className="w-full mt-6 bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Converting...
                </>
              ) : (
                <>
                  <Code className="h-5 w-5 mr-2" />
                  Convert to JSON
                </>
              )}
            </button>

            {/* Status Messages */}
            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start">
                <AlertCircle className="h-5 w-5 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            {success && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-start">
                <Check className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                <p className="text-green-700 text-sm">{success}</p>
              </div>
            )}
          </div>

          {/* Output Section */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold text-gray-800 flex items-center">
                <Code className="h-6 w-6 mr-2 text-indigo-600" />
                JSON Output
              </h2>
              {jsonOutput && (
                <div className="flex space-x-2">
                  <button
                    onClick={copyToClipboard}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm flex items-center"
                  >
                    <Check className="h-4 w-4 mr-1" />
                    Copy
                  </button>
                  <button
                    onClick={downloadJSON}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm flex items-center"
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Download
                  </button>
                </div>
              )}
            </div>

            <div className="bg-gray-50 rounded-lg p-4 h-96 overflow-auto">
              {jsonOutput ? (
                <pre className="text-sm text-gray-800 whitespace-pre-wrap font-mono">
                  {jsonOutput}
                </pre>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <div className="text-center">
                    <Code className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">Your JSON will appear here</p>
                    <p className="text-sm">Upload a CSV file and click convert</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">How to Use</h3>
          <div className="grid md:grid-cols-2 gap-6 text-sm text-gray-600">
            <div>
              <h4 className="font-medium text-gray-800 mb-2">CSV Format Requirements:</h4>
              <ul className="space-y-1 list-disc list-inside">
                <li>Must have two columns: key, value</li>
                <li>Key: Dot notation path (e.g., "sidebar.home", "profile.firstName")</li>
                <li>Value: The actual text/translation</li>
                <li>No empty rows or missing values</li>
                <li>Perfect for translation/localization files</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-800 mb-2">Output Options:</h4>
              <ul className="space-y-1 list-disc list-inside">
                <li><strong>Nested JSON:</strong> Organized hierarchical structure</li>
                <li><strong>Flat JSON:</strong> Simple key-value pairs</li>
                <li>Perfect for i18n, localization, and configuration files</li>
                <li>Download or copy the result</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CSVToJSONConverter;