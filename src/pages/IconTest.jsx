// src/pages/IconTest.jsx
import React from 'react';
import Icon from '../components/Icon/Icon';

const IconTest = () => {
  const iconsToTest = [
    'Dashboard',
    'Parking',
    'Wifi',
    '247Access',
    'Bar',
    'LiveMusic',
    'Sports',
    'PetFriendly',
    'GameZone',
    'ComplimentaryRefreshments',
    'NetworkingOpportunities',
    'BusinessServices',
    'PrimeLocations',
  ];

  return (
    <div style={{ padding: '20px' }}>
      <h1>Icon Library Test Page</h1>
      <p>
        This page displays icons from the @deotech-solutions/icon-library to test if they are loading correctly.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', marginTop: '20px' }}>
        {iconsToTest.map(iconName => (
          <div key={iconName} style={{ border: '1px solid #ccc', padding: '10px', textAlign: 'center' }}>
            <Icon name={iconName} alt={iconName} style={{ width: '50px', height: '50px' }} />
            <p>{iconName}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default IconTest;
