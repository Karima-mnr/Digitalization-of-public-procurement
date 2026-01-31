import React from 'react';

function TestApp() {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-4xl font-bold text-red-600 mb-4">
        TEST: If you see this, React works!
      </h1>
      
      {/* Test Tailwind */}
      <div className="space-y-4">
        <div className="p-4 bg-blue-500 text-white rounded">
          Blue box with Tailwind
        </div>
        <div className="p-4 bg-green-500 text-white rounded">
          Green box with Tailwind
        </div>
        <button className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
          Test Button
        </button>
      </div>
      
      {/* Test images */}
      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4">Test Logos:</h2>
        <div className="flex space-x-4">
          <div className="p-4 bg-white rounded shadow">
            <p className="mb-2">Sigma Logo:</p>
            <img 
              src="/assets/logoUHBC.jpg" 
              alt="Test Sigma" 
              className="h-20 w-20 object-contain border"
              onError={(e) => console.error('Sigma logo failed:', e)}
            />
          </div>
          <div className="p-4 bg-white rounded shadow">
            <p className="mb-2">Full Logo:</p>
            <img 
              src="/assets/FullLogoUHBC.jpg" 
              alt="Test Full" 
              className="h-20 w-40 object-contain border"
              onError={(e) => console.error('Full logo failed:', e)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default TestApp;