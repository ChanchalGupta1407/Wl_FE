export const processEntityData = (selectedItems, masterData, type) => {
  const displayData = [];
  const existingUploads = {};

  if (selectedItems?.length > 0 && masterData) {
    selectedItems
      .filter((item) => item.status !== 'Approved' || !item.isVerified)
      .forEach((selectedItem) => {
        let title, icon, imageUrl, id;

        if (selectedItem.title && selectedItem.description) {
          // Custom item
          id = selectedItem._id;
          title = selectedItem.title;
          icon = selectedItem.icon || null;
          imageUrl = selectedItem.imageUrl || null;
        } else {
          // Master data item
          id = selectedItem[type] || selectedItem._id;
          const masterDataItem = masterData.find((master) => master._id === id);

          if (masterDataItem) {
            title = masterDataItem.value;
            icon = masterDataItem.icon;
            imageUrl = selectedItem.imageUrl || masterDataItem.imageUrl || null;
          } else {
            title = `Unknown ${type === 'amenity' ? 'Amenity' : 'Space Type'}`;
            icon = null;
            imageUrl = selectedItem.imageUrl || null;
          }
        }

        displayData.push({
          id,
          title,
          icon,
          status: selectedItem.status,
          imageUrl,
        });

        if (imageUrl) {
          existingUploads[id] = {
            url: imageUrl,
            uploaded: true,
            fileName: `${type}_${id}.jpg`,
          };
        }
      });
  }
  return { displayData, existingUploads };
};
