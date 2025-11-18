// src/components/Icon/Icon.jsx
import React, { useState, useEffect } from 'react';
import { getIconUrl } from '@deotech-solutions/icon-library';

const Icon = ({ name, alt, ...props }) => {
  const [imageUrl, setImageUrl] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchIcon = async () => {
      if (!name) {
        setError(true);
        setImageUrl(null);
        return;
      }

      setError(false);
      try {
        const url = await getIconUrl(name);
        if (url) {
          setImageUrl(url);
        } else {
          setError(true);
          setImageUrl(null);
          console.error(`Icon "${name}" not found or failed to load.`);
        }
      } catch (e) {
        setError(true);
        setImageUrl(null);
        console.error(`Error loading icon "${name}":`, e);
      }
    };
    fetchIcon();
  }, [name]);

  if (error) {
    return <span>Error loading icon: {name}</span>;
  }
  
  if (!imageUrl) {
    return <span>Loading...</span>; // Or some placeholder
  }

  return (
    <img
      src={imageUrl}
      alt={alt || name}
      onError={() => setError(true)}
      {...props}
    />
  );
};

export default Icon;
