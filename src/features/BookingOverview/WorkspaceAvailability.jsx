import React from 'react';
import { useSelector } from 'react-redux';
import { useGetAvailableTablesQuery } from '@/store/services/entityManagerApi';

const WorkspaceAvailability = ({
  entityId,
  totalSeats,
  selectedDate,
  selectedFrom,
  selectedTo,
}) => {
  const token = useSelector((state) => state.auth?.token);

  const shouldSkip = !selectedDate || !selectedFrom || !selectedTo || !token;

  const { data, isLoading, isError } = useGetAvailableTablesQuery(
    {
      entityId,
      date: selectedDate,
      startTime: selectedFrom,
      endTime: selectedTo,
    },
    {
      skip: shouldSkip,
    },
  );

  if (!token) return <span className="text-xs text-gray-500">{totalSeats} seats</span>;

  if (isLoading) return <span>Checking availability…</span>;
  if (isError) return <span className="text-danger">Error</span>;

  if (shouldSkip) {
    return <span>{totalSeats} seats</span>;
  }

  return <span className="font-semibold">{data?.data?.availableSeats ?? 0} seats available</span>;
};

export default WorkspaceAvailability;
