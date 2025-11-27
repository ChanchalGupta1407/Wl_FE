import ExifReader from 'exifreader';

// NOTE: This value might need to be adjusted. 2 days might be too strict for a restaurant.
const IMAGE_MAX_AGE_DAYS = 2; // Images should not be older than 2 days

const isStockPhoto = (exifData) => {
  // --- Scoring System Configuration ---
  const scoreThreshold = 10;
  const heuristics = {
    // Strong indicators
    copyrightKeywords: {
      score: 10,
      keywords: ['stock', 'getty', 'shutterstock', 'istock', 'unsplash', 'photo agency'],
    },
    artistKeywords: {
      score: 8,
      keywords: ['stock', 'getty', 'shutterstock', 'istock', 'unsplash', 'photo agency'],
    },
    softwareKeywords: { score: 5, keywords: ['stockphoto', 'watermark', 'gimp', 'canva'] },
    userCommentKeywords: {
      score: 10,
      keywords: ['stock', 'getty', 'shutterstock', 'istock', 'unsplash', 'watermark'],
    },

    // Weaker indicators (with lower scores)
    professionalSoftware: {
      score: 1,
      keywords: ['adobe photoshop', 'lightroom', 'corel paintshop'],
    },
    missingMakeModel: { score: 3 },
    lowISO: { score: 1, maxISO: 200 },
    fastShutter: { score: 1, minShutterSpeed: 250 }, // 1/250s or faster
    manualExposure: { score: 2, keywords: ['Manual', 'Aperture priority'] },
    flashNotFired: { score: 1 },
  };

  let totalScore = 0;

  // --- Helper Functions ---
  const checkKeywords = (text, keywords) => {
    if (!text) return false;
    return keywords.some((keyword) => text.toLowerCase().includes(keyword));
  };

  // --- Run Heuristics ---

  // Strong indicators
  if (checkKeywords(exifData.Copyright?.description, heuristics.copyrightKeywords.keywords)) {
    totalScore += heuristics.copyrightKeywords.score;
  }
  if (checkKeywords(exifData.Artist?.description, heuristics.artistKeywords.keywords)) {
    totalScore += heuristics.artistKeywords.score;
  }
  if (checkKeywords(exifData.Software?.description, heuristics.softwareKeywords.keywords)) {
    totalScore += heuristics.softwareKeywords.score;
  }
  if (checkKeywords(exifData.UserComment?.description, heuristics.userCommentKeywords.keywords)) {
    totalScore += heuristics.userCommentKeywords.score;
  }

  // Weaker indicators
  if (checkKeywords(exifData.Software?.description, heuristics.professionalSoftware.keywords)) {
    totalScore += heuristics.professionalSoftware.score;
  }

  const hasOtherExif = Object.keys(exifData).length > 5; // A more robust check for presence of other EXIF data
  if (hasOtherExif && (!exifData.Make?.description || !exifData.Model?.description)) {
    totalScore += heuristics.missingMakeModel.score;
  }

  if (exifData.ISOSpeedRatings?.description <= heuristics.lowISO.maxISO) {
    totalScore += heuristics.lowISO.score;
  }

  if (exifData.ExposureTime?.description) {
    const [numerator, denominator] = exifData.ExposureTime.description.split('/').map(Number);
    if (
      denominator &&
      numerator &&
      denominator / numerator >= heuristics.fastShutter.minShutterSpeed
    ) {
      totalScore += heuristics.fastShutter.score;
    }
  }

  if (exifData.Flash?.description?.includes('did not fire')) {
    totalScore += heuristics.flashNotFired.score;
  }

  if (
    exifData.ExposureProgram?.description &&
    checkKeywords(exifData.ExposureProgram.description, heuristics.manualExposure.keywords)
  ) {
    totalScore += heuristics.manualExposure.score;
  }

  // --- Final Decision ---
  return totalScore >= scoreThreshold;
};

export const validateImageForUpload = async (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const arrayBuffer = e.target.result;
        const tags = ExifReader.load(arrayBuffer);

        // Check for presence of EXIF data
        if (Object.keys(tags).length === 0) {
          return resolve({
            isValid: false,
            reason: 'Image has no EXIF data. Please upload an image with metadata.',
          });
        }

        // Check image age
        const dateTimeOriginal = tags.DateTimeOriginal?.description || tags.CreateDate?.description;
        if (dateTimeOriginal) {
          const imageDate = new Date(
            dateTimeOriginal.replace(/^(\d{4}):(\d{2}):(\d{2})/, '$1-$2-$3'),
          );
          if (isNaN(imageDate.getTime())) {
            console.warn(
              `[ImageValidator] Could not parse date "${dateTimeOriginal}". Skipping age check.`,
            );
          } else {
            const twoDaysAgo = new Date();
            twoDaysAgo.setDate(twoDaysAgo.getDate() - IMAGE_MAX_AGE_DAYS);
            if (imageDate < twoDaysAgo) {
              return resolve({
                isValid: false,
                reason: `Image is older than ${IMAGE_MAX_AGE_DAYS} days.`,
              });
            }
          }
        } else {
          // If no date, we can't verify age, but we shouldn't fail the upload for this reason alone.
          console.error(
            `[ImageValidator] No creation date found in EXIF for ${file.name}. Skipping age check.`,
          );
        }

        // Check for stock photo indicators
        if (isStockPhoto(tags)) {
          return resolve({ isValid: false, reason: 'Image appears to be a stock photo.' });
        }

        resolve({ isValid: true, reason: 'Image metadata passed pre-verification.' });
      } catch (exifError) {
        console.warn(
          `[ImageValidator] Error reading EXIF data for ${file.name}: ${exifError.message}`,
        );
        resolve({
          isValid: false,
          reason: "Could not read EXIF data. Please ensure it's a valid image with metadata.",
        });
      }
    };

    reader.onerror = () => {
      console.error(`[ImageValidator] File read error for ${file.name}.`);
      resolve({ isValid: false, reason: 'Failed to read file.' });
    };

    reader.readAsArrayBuffer(file);
  });
};
