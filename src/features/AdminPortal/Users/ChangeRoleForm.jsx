import React, { useState, useEffect } from 'react';

const roleOptions = [
  { value: 'professional', label: 'Professional' },
  { value: 'entity_manager', label: 'Entity Manager' },
  { value: 'referral_partner', label: 'Referral Partner' },
  { value: 'organisation', label: 'Organisation' },
  { value: 'employee', label: 'Employee' },
];

const ChangeRoleForm = ({ currentRole, onRoleChange }) => {
  const [selectedRole, setSelectedRole] = useState(currentRole);

  useEffect(() => {
    setSelectedRole(currentRole);
  }, [currentRole]);

  const handleRoleChange = (e) => {
    const newRole = e.target.value;
    setSelectedRole(newRole);
    onRoleChange(newRole);
  };

  return (
    <select
      value={selectedRole}
      onChange={handleRoleChange}
      className="w-full p-2 border border-gray-300 rounded-md mb-4"
    >
      {roleOptions.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
};

export default ChangeRoleForm;
