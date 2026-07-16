import React from 'react';

const AuditItemDetails = ({ item, masterData, enlargedImage, setEnlargedImage }) => {
  if (!item) {
    return null;
  }

  const { imageUrl, verificationResult, bedrockVerified, localAiVerified } = item;
  const masterDataItem = masterData.find((md) => md.value === item.value);

  return (
    <div className="bg-white border border-gray-200 rounded-[20px] p-5 mt-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-teal-600">Audit Item Details</h2>
        <div className="flex gap-2">
          {localAiVerified && (
            <span className="bg-blue-100 text-blue-700 text-xs font-medium px-2.5 py-0.5 rounded-full border border-blue-200">
              Local AI Verified
            </span>
          )}
          {bedrockVerified && (
            <span className="bg-purple-100 text-purple-700 text-xs font-medium px-2.5 py-0.5 rounded-full border border-purple-200">
              Bedrock Verified
            </span>
          )}
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          {imageUrl && (
            <div 
              className="relative mb-4 overflow-hidden rounded-lg cursor-zoom-in cursor-pointer"
              onClick={() => setEnlargedImage(imageUrl)}
            >
              <img
                src={imageUrl}
                alt="Audit"
                className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-110"
              />
            </div>
          )}
          {masterDataItem && (
            <div>
              <h3 className="font-semibold  mb-1">{masterDataItem.value}</h3>
              <p className="text-sm text-gray-600">{masterDataItem.description}</p>
            </div>
          )}
        </div>
        {verificationResult && (
          <div>
            <h3 className="font-semibold  mb-2">AI Analysis Reasoning</h3>
            <div className="prose prose-sm max-w-none">
              <pre className="bg-gray-100 p-4 rounded-lg text-sm text-gray-800 overflow-x-auto whitespace-pre-wrap">
                {verificationResult}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuditItemDetails;
