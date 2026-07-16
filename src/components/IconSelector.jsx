import React, { useState, useEffect, useRef } from 'react';
// import { iconMap, getIconUrl } from '@deotech-solutions/icon-library'; // Removed eager import
import { getIconModule } from '../utils/iconLoader';

export default function IconSelector({ selectedIcon, setSelectedIcon }) {
  const [inputValue, setInputValue] = useState('');
  const [allIcons, setAllIcons] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    const loadIcons = async () => {
      try {
        const { iconNames } = await import('@deotech-solutions/icon-library/src/iconNames.js');
        if (mounted) {
          setAllIcons(iconNames);
        }
      } catch (error) {
        console.error('Failed to load icon map', error);
      }
    };
    loadIcons();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (selectedIcon) {
      setInputValue(selectedIcon);
    } else {
      setInputValue('');
    }
  }, [selectedIcon]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredIconOptions =
    inputValue.length >= 1
      ? allIcons.filter((iconName) =>
          iconName.toLowerCase().includes(inputValue.toLowerCase())
        )
      : [];

  const IconOption = ({ value, onClick }) => {
    const [iconUrl, setIconUrl] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      let mounted = true;
      const fetchIcon = async () => {
        if (value) {
          setLoading(true);
          try {
            const url = await getIconModule(value);
            if (mounted) setIconUrl(url || '');
          } catch (error) {
            console.error('Error loading icon:', error);
            if (mounted) setIconUrl('');
          } finally {
            if (mounted) setLoading(false);
          }
        }
      };
      fetchIcon();
      return () => {
        mounted = false;
      };
    }, [value]);

    return (
      <li
        onClick={() = className="cursor-pointer"> onClick(value)}
        className="flex items-center px-3 py-2 hover:bg-gray-200 cursor-pointer text-sm"
      >
        <div className="mr-2 w-5 h-5 flex items-center justify-center">
          {loading ? (
            <div className="w-3 h-3 border-2 border-gray-300 border-t-teal-500 rounded-full animate-spin" />
          ) : iconUrl ? (
            <img src={iconUrl} alt={value} className="w-5 h-5 object-contain" />
          ) : null}
        </div>
        <span>{value}</span>
      </li>
    );
  };

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <div className="relative">
        <input
          type="text"
          id="icon"
          name="icon"
          className="block w-full px-3 py-2 bg-[#f1f2f5] border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
          placeholder="Type to search icons..."
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          autoComplete="off"
          required
        />
        {inputValue && (
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            onClick={() => {
              setInputValue('');
              setSelectedIcon('');
              setIsOpen(false);
            }}
          >
            ×
          </button>
        )}
      </div>

      {isOpen && (inputValue.length >= 1) && (
        <ul className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
          {filteredIconOptions.length > 0 ? (
            filteredIconOptions.map((iconName) => (
              <IconOption
                key={iconName}
                value={iconName}
                onClick={(val) => {
                  setSelectedIcon(val);
                  setInputValue(val);
                  setIsOpen(false);
                }}
              />
            ))
          ) : (
            <li className="px-3 py-2 text-sm text-gray-500">
              {inputValue.length >= 2 ? 'No icons found' : 'Type at least 2 characters to search'}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
