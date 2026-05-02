import React from 'react';
import { Button } from '../features/BookingOverview/ui/button';

const TabButton = React.memo(({ label, currentTab, setTab }) => (
  <Button
    variant={currentTab === label ? 'default' : 'outline'}
    className="rounded-full text-xs md:text-sm capitalize"
    onClick={() => setTab(label)}
  >
    {label}
  </Button>
));

export default TabButton;
