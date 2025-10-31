import React from 'react';
import { Button } from '../features/BookingOverview/ui/button';

const FilterButton = React.memo(({ label, currentFilter, setFilter }) => (
  <Button
    variant={currentFilter === label ? 'default' : 'outline'}
    size="sm"
    className="capitalize"
    onClick={() => setFilter(label)}
  >
    {label}
  </Button>
));

export default FilterButton;
