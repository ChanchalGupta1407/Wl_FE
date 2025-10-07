import React from 'react';

const AuditItemDetails = ({ item, masterData, enlargedImage, setEnlargedImage }) => {
  if (!item) {
    return null;
  }

  const { imageUrl, bedrock_response, amenity, spacetype } = item;
  const masterDataItem = masterData.find((md) => md.value === (amenity?.value || spacetype?.value));

  return (
    <div className="bg-white border border-gray-200 rounded-[20px] p-5 mt-8">
      <h2 className="text-xl font-semibold mb-6 text-teal-600">Audit Item Details</h2>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          {imageUrl && (
            <div
              className="relative mb-4 overflow-hidden rounded-lg cursor-zoom-in"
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
              <h3 className="font-semibold text-gray-900 mb-1">{masterDataItem.value}</h3>
              <p className="text-sm text-gray-600">{masterDataItem.description}</p>
            </div>
          )}
        </div>
        {bedrock_response && (
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Bedrock Analysis</h3>
            <div className="prose prose-sm max-w-none">
              <pre className="bg-gray-100 p-4 rounded-lg text-sm text-gray-800 overflow-x-auto">
                {bedrock_response}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuditItemDetails;
