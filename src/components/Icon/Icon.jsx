// src/components/Icon/Icon.jsx
import React, { useState, useEffect } from 'react';

const Icon = ({ name, alt, className, style, ...rest }) => {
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

  // Container span receives Tailwind size classes, img fills it
  if (!imageUrl) {
    return (
      <span
        className={className}
        style={{ display: 'inline-block', ...style }}
        {...rest}
      />
    );
  }

  return (
    <span
      className={className}
      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', ...style }}
      {...rest}
    >
      <img
        src={imageUrl}
        alt={alt || name}
        loading="lazy"
        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
      />
    </span>
  );
};

export default Icon;

