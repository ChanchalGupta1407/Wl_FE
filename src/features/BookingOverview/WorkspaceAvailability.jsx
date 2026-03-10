import React from 'react';
import { useSelector } from 'react-redux';
import { useGetAvailableTablesQuery } from '@/store/services/entityManagerApi';

const WorkspaceAvailability = ({
  entityId,
  totalSeats,
  totalAvailableSeats,
  selectedDate,
  selectedFrom,
  selectedTo,
}) => {
  const token = useSelector((state) => state.auth?.token);

  const shouldSkip = !selectedDate || !selectedFrom || !selectedTo || !token;

  let startIso, endIso;
  if (!shouldSkip) {
    const startObj = new Date(`${selectedDate}T${selectedFrom}`);
    const endObj = new Date(`${selectedDate}T${selectedTo}`);
    if (endObj <= startObj) {
      endObj.setDate(endObj.getDate() + 1); // handle overnight
    }
    startIso = startObj.toISOString();
    endIso = endObj.toISOString();
  }

  const { data, isLoading, isError } = useGetAvailableTablesQuery(
    {
      entityId,
      date: selectedDate,
      startTime: selectedFrom,
      endTime: selectedTo,
      startDateIso: startIso,
      endDateIso: endIso,
    },
    {
      skip: shouldSkip || !startIso || !endIso,
    },
  );

  if (!token || shouldSkip) {
    if (totalSeats > 0) {
      return <span className="text-gray-600 font-medium">Capacity: {totalSeats} seats</span>;
    } else {
      return <span className="text-gray-500 text-xs italic">Seat info not available</span>;
    }
  }

  if (isLoading) return <span className="text-gray-500 text-sm">Checking availability…</span>;
  if (isError) return <span className="text-danger text-sm">Error checking seats</span>;

  return (
    <span className="font-semibold text-teal-primary">
      {data?.data?.availableSeats ?? 0} seats available for selected time
    </span>
  );
};

export default WorkspaceAvailability;
