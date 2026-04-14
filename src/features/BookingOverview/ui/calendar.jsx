import React from 'react';
import Icon from '../../../../components/Icon/Icon';
import Button from '../../../../components/common/Button';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const Calendar = ({ mode = 'single', selected, onSelect, disabled, className = '', ...props }) => {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = React.useState(
    selected
      ? new Date(selected.getFullYear(), selected.getMonth())
      : new Date(today.getFullYear(), today.getMonth()),
  );

  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];

    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const handleDateClick = (date) => {
    if (!disabled || !disabled(date)) {
      onSelect?.(date);
    }
  };

  const isDateSelected = (date) => {
    if (!selected || !date) return false;
    return date.toDateString() === selected.toDateString();
  };

  const isDateToday = (date) => {
    if (!date) return false;
    return date.toDateString() === today.toDateString();
  };

  const isDateDisabled = (date) => {
    if (!date || !disabled) return false;
    return disabled(date);
  };

  const goToPreviousMonth = () => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1));
  };

  const days = getDaysInMonth(currentMonth);

  return (
    <div className={`w-full ${className}`} {...props}>
      <div className="flex items-center justify-between p-3">
        <Button
          type="button"
          onClick={goToPreviousMonth}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-7 w-7"
          title="Previous Month"
        >
          <Icon name="LeftArrow" className="h-4 w-4" />
        </Button>

        <div className="text-sm font-medium">
          {months[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </div>

        <Button
          type="button"
          onClick={goToNextMonth}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-7 w-7"
          title="Next Month"
        >
          <Icon name="RightArrow" className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1 p-3 pt-0">
        {weekDays.map((day) => (
          <div key={day} className="text-center text-sm font-medium text-muted-foreground">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 p-3 pt-0">
        {days.map((date, index) => {
          if (!date) {
            return <div key={index} className="h-8 w-8" />;
          }

          const isSelected = isDateSelected(date);
          const isToday = isDateToday(date);
          const isDisabled = isDateDisabled(date);

          return (
            <Button
              key={date.toISOString()}
              type="button"
              onClick={() => handleDateClick(date)}
              disabled={isDisabled}
              className={`
                h-8 w-8 rounded-md text-sm font-normal ring-offset-background transition-colors
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                disabled:pointer-events-none disabled:opacity-50
                hover:bg-accent hover:text-accent-foreground
                ${
                  isSelected
                    ? 'bg-[#0d9488] text-[#0d9488]-foreground hover:bg-[#0d9488] hover:text-[#0d9488]-foreground focus:bg-[#0d9488] focus:text-[#0d9488]-foreground'
                    : isToday
                      ? 'bg-accent text-accent-foreground'
                      : ''
                }
              `}
              title={date.toDateString()}
            >
              {date.getDate()}
            </Button>
          );
        })}
      </div>
    </div>
  );
};

export { Calendar };
