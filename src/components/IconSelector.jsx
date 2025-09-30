import React, { useState, useEffect } from 'react';
import Select from 'react-select';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';

const allFontAwesomeIcons = Object.keys(fas)
  .filter((key) => key !== 'prefix' && key !== 'iconName' && key !== 'icon')
  .map((key) => fas[key].iconName);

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

  useEffect(() => {
    if (selectedIcon) {
      setInputValue(selectedIcon);
    } else {
      setInputValue('');
    }
  }, [selectedIcon]);

  const filteredIconOptions =
    inputValue.length >= 1
      ? allFontAwesomeIcons
          .filter((iconName) => iconName.toLowerCase().includes(inputValue.toLowerCase()))
          .map((iconName) => ({
            value: iconName,
            label: iconName,
          }))
      : [];

  const formatOptionLabel = ({ value }) => {
    return (
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {value && <FontAwesomeIcon icon={['fas', value]} style={{ marginRight: '8px' }} />}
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
      formatOptionLabel={formatOptionLabel}
      isClearable
      required
      noOptionsMessage={() =>
        inputValue.length >= 2 ? 'No icons found' : 'Type at least 2 characters to search'
      }
    />
  );
}
