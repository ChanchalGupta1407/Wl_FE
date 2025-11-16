// src/components/Icon/Icon.jsx
import React, { useState, useEffect } from 'react';
import { iconMap, getIconUrl } from '@Deotech-Solutions/icon-library';

const Icon = ({ name, alt, ...props }) => {
  const [imageUrl, setImageUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!name || !iconMap[name]) {
      setError(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(false);
    // Dynamically import the image asset
    // Note: Vite handles asset paths during build.
    // For a published library, the path needs to be relative to the dist folder.
    // The getIconUrl function returns a path like './assets/icon.webp'.
    // When imported from the library, Vite will resolve this correctly.
    import(`@Deotech-Solutions/icon-library/dist/${getIconUrl(name)}`)
      .then(module => {
        setImageUrl(module.default);
        setLoading(false);
      })
      .catch(err => {
        console.error(`Failed to load icon: ${name}`, err);
        setError(true);
        setLoading(false);
      });
  }, [name]);

  if (loading) {
    return <span>Loading Icon...</span>; // Or a loading spinner
  }

  if (error) {
    return <span>Error loading icon: {name}</span>; // Or a fallback icon
  }

  return <img src={imageUrl} alt={alt || name} {...props} />;
};

export default Icon;