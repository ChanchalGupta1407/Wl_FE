export const processEntityData = (entityItems, masterData, type) => {
  const displayData = [];
  const existingUploads = {};

  entityItems.forEach((item) => {
    // The item itself is the populated MasterData object with status and imageUrl merged in
    const populatedItem = item;

    // Remove warnings as the structure is now understood
    // if (!populatedItem) {
    //   console.warn(`Warning: Populated item for type '${type}' is missing for item:`, item);
    // } else if (!populatedItem.value) {
    //   console.warn(`Warning: 'value' is missing for populated item of type '${type}':`, populatedItem);
    // }
    
    displayData.push({
      id: populatedItem?._id || item._id,
      title: populatedItem?.value || `Unknown ${type}`,
      icon: populatedItem?.icon || 'question-circle',
      imageUrl: item.imageUrl,
      status: item.status,
      verificationResult: item.verificationResult, // Corrected to match backend
    });

    if (item.imageUrl) {
      existingUploads[populatedItem?._id || item._id] = {
        url: item.imageUrl,
        uploaded: true,
        fileName: item.imageUrl.split('/').pop(),
      };
    }
  });

  return { displayData, existingUploads };
};
