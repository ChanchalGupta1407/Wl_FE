import React, { useState, useEffect } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';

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
    <Select
      variant="modern"
      value={selectedRole || ''}
      onValueChange={(val) =>
        handleRoleChange({
          target: {
            value: val,
          },
        })
      }
    >
      <SelectTrigger className="w-full p-2 border border-gray-300 rounded-md mb-4">
        <SelectValue placeholder="Select Role" />
      </SelectTrigger>

      <SelectContent>
        {roleOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default ChangeRoleForm;
