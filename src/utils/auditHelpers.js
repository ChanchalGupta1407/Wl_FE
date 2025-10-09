export const processEntityData = (entityItems, masterData, type) => {
  const displayData = [];
  const existingUploads = {};

  entityItems.forEach((item) => {
    const masterItem = masterData.find((m) => m._id === item[type]?._id);
    if (masterItem) {
      displayData.push({
        id: masterItem._id,
        title: masterItem.value,
        icon: masterItem.icon,
        imageUrl: item.imageUrl,
        status: item.status,
        verificationResults: item.verificationResults,
      });
      if (item.imageUrl) {
        existingUploads[masterItem._id] = {
          url: item.imageUrl,
          uploaded: true,
          fileName: item.imageUrl.split('/').pop(), // Basic filename extraction
        };
      }
    }
  });

  return { displayData, existingUploads };
};
