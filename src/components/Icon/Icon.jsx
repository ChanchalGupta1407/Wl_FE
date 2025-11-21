// src/components/Icon/Icon.jsx
import React from 'react';
import { getIconUrl } from '@deotech-solutions/icon-library';

const Icon = ({ name, alt, ...props }) => {
  const imageUrl = getIconUrl(name);

  if (!imageUrl) {
    console.error(`Icon "${name}" not found or failed to load.`);
    return <span>Error loading icon: {name}</span>;
  }

  return <img src={imageUrl} alt={alt || name} loading="lazy" {...props} />;
};

export default Icon;
