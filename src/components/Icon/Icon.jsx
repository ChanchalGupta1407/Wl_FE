// src/components/Icon/Icon.jsx
import React, { useState, useEffect } from 'react';

const Icon = ({ name, alt, ...props }) => {
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    let mounted = true;
    const fetchIcon = async () => {
      try {
        // Dynamic import to avoid bundling the huge icon library in the main chunk
        const { getIconUrl } = await import('@deotech-solutions/icon-library');
        const url = getIconUrl(name);
        if (mounted) setImageUrl(url);
      } catch (error) {
        console.error(`Icon "${name}" not found or failed to load.`, error);
      }
    };

    if (name) fetchIcon();

    return () => {
      mounted = false;
    };
  }, [name]);

  if (!imageUrl) {
    // Return null or a placeholder while loading
    // This prevents layout shift if dimensions are provided in props
    // Using a simple span as placeholder
    return (
      <span
        style={{
          display: 'inline-block',
          width: props.width || '1em',
          height: props.height || '1em',
        }}
      />
    );
  }

  return <img src={imageUrl} alt={alt || name} loading="lazy" {...props} />;
};

export default Icon;
