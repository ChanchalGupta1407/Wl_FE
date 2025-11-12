export const getBaseurl = () => {
  const config = window.RUNTIME_CONFIG;

  if (!config || !config.API_BASE_URL) {
    console.error('BASE_URL is not defined in config:', config);
  }

  const base = config.API_BASE_URL;
  return base.endsWith('/api') ? base : `${base}/api`;
};

export const getS3url = () => {
  const config = window.RUNTIME_CONFIG;

  if (!config || !config.S3_URL) {
    console.error('S3_URL is not defined in config:', config);
  }

  const s3_url = config.S3_URL;
  return s3_url;
};
