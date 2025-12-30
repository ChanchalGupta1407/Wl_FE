import React from 'react';
import { useGetAvailableTablesQuery } from '@/store/services/entityManagerApi';

const WorkspaceAvailability = ({
  entityId,
  totalSeats,
  selectedDate,
  selectedFrom,
  selectedTo,
}) => {
  const shouldSkip = !selectedDate || !selectedFrom || !selectedTo;

  const { data, isLoading, isError } = useGetAvailableTablesQuery(
    {
      entityId,
      date: selectedDate,
      startTime: selectedFrom,
      endTime: selectedTo,
    },
    {
      skip: shouldSkip,
    }
  );

  if (isLoading) return <span>Checking availability…</span>;
  if (isError) return <span className="text-danger">Error</span>;

  // agar date/time select nahi hua
  if (shouldSkip) {
    return <span>{totalSeats} seats</span>;
  }

  return (
    <span className="font-semibold">
      {data?.data?.availableSeats ?? 0} seats available
    </span>
  );
};

export default WorkspaceAvailability;
