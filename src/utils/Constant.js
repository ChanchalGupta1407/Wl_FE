export const getBaseurl = () => {
  const base = import.meta.env.VITE_API_BASE_URL;

  if (!base) {
    console.error('VITE_API_BASE_URL is not defined in environment');
  }

  return base?.endsWith('/api') ? base : `${base}/api`;
};

export const getS3url = () => {
  const s3_url = import.meta.env.VITE_S3_URL;

  if (!s3_url) {
    console.error('VITE_S3_URL is not defined in environment');
  }

  return s3_url;
};

export const getEnv = () => {
  return import.meta.env.VITE_ENV || 'prod';
};
