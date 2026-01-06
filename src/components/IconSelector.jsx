import React, { useState, useEffect } from 'react';
import Select from 'react-select';
// import { iconMap, getIconUrl } from '@deotech-solutions/icon-library'; // Removed eager import

const customStyles = {
  option: (provided, state) => ({
    ...provided,
    backgroundColor: state.isFocused ? '#E5E7EB' : '#FFFFFF',
  }),
  control: (provided) => ({
    ...provided,
    backgroundColor: '#f1f2f5',
    border: '1px solid rgb(75 85 99)',
  }),
  singleValue: (provided) => ({
    ...provided,
  }),
};

export default function IconSelector({ selectedIcon, setSelectedIcon }) {
  const [inputValue, setInputValue] = useState('');
  const [allIcons, setAllIcons] = useState([]);

  useEffect(() => {
    let mounted = true;
    const loadIcons = async () => {
        try {
            const { iconMap } = await import('@deotech-solutions/icon-library');
            if (mounted) {
                setAllIcons(Object.keys(iconMap));
            }
        } catch (error) {
            console.error("Failed to load icon map", error);
        }
    };
    loadIcons();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (selectedIcon) {
      setInputValue(selectedIcon);
    } else {
      setInputValue('');
    }
  }, [selectedIcon]);

  const filteredIconOptions =
    inputValue.length >= 1
      ? allIcons
          .filter((iconName) => iconName.toLowerCase().includes(inputValue.toLowerCase()))
          .map((iconName) => ({
            value: iconName,
            label: iconName,
          }))
      : [];

  const IconOptionLabel = ({ value }) => {
    const [iconUrl, setIconUrl] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      let mounted = true;
      const fetchIcon = async () => {
        if (value) {
          setLoading(true);
          try {
            const { getIconUrl } = await import('@deotech-solutions/icon-library');
            if (mounted) {
                const url = await getIconUrl(value);
                setIconUrl(url);
            }
          } catch (error) {
            console.error('Error loading icon:', error);
            if (mounted) setIconUrl('');
          } finally {
            if (mounted) setLoading(false);
          }
        } else {
          if (mounted) {
              setIconUrl('');
              setLoading(false);
          }
        }
      };
      fetchIcon();
      return () => { mounted = false; };
    }, [value]);

    return (
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {loading ? (
          <div style={{ marginRight: '8px', width: '20px', height: '20px' }}>Loading...</div> // Placeholder for loading
        ) : iconUrl ? (
          <img
            src={iconUrl}
            alt={value}
            style={{ marginRight: '8px', width: '20px', height: '20px' }}
          />
        ) : (
          <div style={{ marginRight: '8px', width: '20px', height: '20px' }}></div> // Empty space if no icon
        )}
        {value}
      </div>
    );
  };

  return (
    <Select
      id="icon"
      name="icon"
      options={filteredIconOptions}
      styles={customStyles}
      placeholder="Type to search icons..."
      value={selectedIcon ? { value: selectedIcon, label: selectedIcon } : null}
      onChange={(option) => setSelectedIcon(option ? option.value : '')}
      onInputChange={(newValue) => setInputValue(newValue)}
      inputValue={inputValue}
      formatOptionLabel={(option) => <IconOptionLabel value={option.value} />}
      isClearable
      required
      noOptionsMessage={() =>
        inputValue.length >= 2 ? 'No icons found' : 'Type at least 2 characters to search'
      }
    />
  );
}
