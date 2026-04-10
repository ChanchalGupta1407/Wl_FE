import { describe, it, expect } from 'vitest';
import {
  toMinutes,
  fromMinutes,
  isOvernightSchedule,
  isTimeInWindow,
  getTimeConstraints,
  isMinuteValid,
  ceilToStep
} from './timeConstraints';

describe('timeConstraints Utility', () => {
  const normalAvailability = {
    Monday: { open: '09:00', close: '18:00', status: 'Open' },
  };

  const overnightAvailability = {
    Tuesday: { open: '18:00', close: '02:00', status: 'Open' },
  };

  const closedAvailability = {
    Sunday: { open: '00:00', close: '00:00', status: 'Closed' }
  };

  describe('Basic Helpers', () => {
    it('toMinutes converts correctly', () => {
      expect(toMinutes('09:00')).toBe(540);
      expect(toMinutes('18:30')).toBe(1110);
      expect(toMinutes('00:00')).toBe(0);
      expect(toMinutes('23:59')).toBe(1439);
    });

    it('fromMinutes converts correctly', () => {
      expect(fromMinutes(540)).toBe('09:00');
      expect(fromMinutes(1110)).toBe('18:30');
      expect(fromMinutes(0)).toBe('00:00');
      expect(fromMinutes(1439)).toBe('23:59');
    });

    it('ceilToStep rounds correctly', () => {
      expect(ceilToStep(12, 15)).toBe(15);
      expect(ceilToStep(15, 15)).toBe(15);
      expect(ceilToStep(0, 15)).toBe(0);
      expect(ceilToStep(59, 15)).toBe(60);
    });

    it('isOvernightSchedule identifies correctly', () => {
      expect(isOvernightSchedule('09:00', '18:00')).toBe(false);
      expect(isOvernightSchedule('18:00', '02:00')).toBe(true);
    });

    it('isTimeInWindow handles normal and overnight', () => {
      // Normal: 09:00 - 18:00
      expect(isTimeInWindow(toMinutes('10:00'), 540, 1080, false)).toBe(true);
      expect(isTimeInWindow(toMinutes('08:00'), 540, 1080, false)).toBe(false);
      expect(isTimeInWindow(toMinutes('19:00'), 540, 1080, false)).toBe(false);

      // Overnight: 18:00 - 02:00 (1080 - 120)
      expect(isTimeInWindow(toMinutes('20:00'), 1080, 120, true)).toBe(true);
      expect(isTimeInWindow(toMinutes('01:00'), 1080, 120, true)).toBe(true);
      expect(isTimeInWindow(toMinutes('15:00'), 1080, 120, true)).toBe(false);
    });
  });

  describe('getTimeConstraints - Normal Day (Open 9 AM - 6 PM)', () => {
    it('Booking in the future (10 AM)', () => {
      const result = getTimeConstraints({
        selectedDate: '2024-01-01', // Assume Monday
        weeklyAvailability: normalAvailability,
        role: 'start',
        // Mock "now" to be Sunday (future booking)
        nowOverride: new Date('2023-12-31T10:00:00')
      });

      expect(result.closedDay).toBe(false);
      expect(result.defaultTime).toBe('09:00');
      expect(result.disabledHours.has(8)).toBe(true); // 8 AM disabled
      expect(result.disabledHours.has(9)).toBe(false); // 9 AM enabled
      expect(result.disabledHours.has(18)).toBe(false); // 6 PM enabled (close is 18:00)
      expect(result.disabledHours.has(19)).toBe(true); // 7 PM disabled
    });

    it('Booking today, past opening time (Booking at 5:45 PM)', () => {
      const result = getTimeConstraints({
        selectedDate: '2024-01-01', // Assume Monday
        weeklyAvailability: normalAvailability,
        role: 'start',
        // Mock "now" to be 17:45 (5:45 PM)
        nowOverride: new Date('2024-01-01T17:45:00'),
        cutoffMinutes: 15
      });

      expect(result.closedDay).toBe(false);
      // Earliest allowed is 17:45 + 15 = 18:00
      expect(result.defaultTime).toBe('18:00');
      // 17 (5PM) should be thoroughly disabled up to 17:59
      const min5p = result.disabledMinutes(17);
      expect(min5p.has(45)).toBe(true); // 17:45 disabled (needs 15m buffer)
      expect(min5p.has(59)).toBe(true); // 17:59 disabled
    });

    it('Booking today, after closing (Booking at 7:00 PM)', () => {
        const result = getTimeConstraints({
            selectedDate: '2024-01-01', // Assume Monday
            weeklyAvailability: normalAvailability,
            role: 'start',
            // Mock "now" to be 19:00
            nowOverride: new Date('2024-01-01T19:00:00'),
            cutoffMinutes: 15
          });
          // Whole day should be blocked off because no slots are available
          expect(result.closedDay).toBe(true);
    });
  });

  describe('getTimeConstraints - Overnight Day (Open 6 PM - 2 AM)', () => {
    it('Booking in the future', () => {
      const result = getTimeConstraints({
        selectedDate: '2024-01-02', // Tuesday
        weeklyAvailability: overnightAvailability,
        role: 'start',
        nowOverride: new Date('2024-01-01T10:00:00')
      });

      expect(result.closedDay).toBe(false);
      expect(result.defaultTime).toBe('18:00');
      expect(result.disabledHours.has(17)).toBe(true);
      expect(result.disabledHours.has(20)).toBe(false); // 8 PM
      expect(result.disabledHours.has(1)).toBe(false);  // 1 AM
      expect(result.disabledHours.has(3)).toBe(true);   // 3 AM 
    });

    it('Booking today, current time is 8 PM (20:00)', () => {
      const result = getTimeConstraints({
        selectedDate: '2024-01-02', // Tuesday
        weeklyAvailability: overnightAvailability,
        role: 'start',
        nowOverride: new Date('2024-01-02T20:00:00'),
        cutoffMinutes: 15
      });

      expect(result.closedDay).toBe(false);
      expect(result.defaultTime).toBe('20:15'); // 8:00 + 15m
      
      const disabled20 = result.disabledMinutes(20);
      expect(disabled20.has(0)).toBe(true); // 20:00 disabled
      expect(disabled20.has(15)).toBe(false); // 20:15 enabled
      expect(result.disabledHours.has(1)).toBe(false); // 1 AM tomorrow enabled
    });

    it('Booking "today", current time is 1 AM (01:00)', () => {
        // Technically it's Wednesday 1 AM, but physically the user clicked Tuesday's open slot
        const result = getTimeConstraints({
          selectedDate: '2024-01-02', // Tuesday
          weeklyAvailability: overnightAvailability,
          role: 'start',
          nowOverride: new Date('2024-01-02T01:00:00'), // Representing the Tuesday shift going into early Wed
          cutoffMinutes: 15
        });
  
        expect(result.closedDay).toBe(false);
        expect(result.defaultTime).toBe('01:15'); // 1:00 + 15m
        
        // 18:00 from "today" should be blocked because it's past
        expect(result.disabledHours.has(18)).toBe(true); 
        
        const disabled1 = result.disabledMinutes(1);
        expect(disabled1.has(0)).toBe(true); // 01:00 disabled
        expect(disabled1.has(15)).toBe(false); // 01:15 enabled
        expect(result.disabledHours.has(2)).toBe(false); // 02:00 enabled (close)
    });
  });

  describe('getTimeConstraints - Same-day cutoff', () => {
    it('Booking precisely 11 minutes before a 15-minute boundary (e.g. 10:04 AM -> 10:15)', () => {
        const result = getTimeConstraints({
            selectedDate: '2024-01-01', // Monday
            weeklyAvailability: normalAvailability,
            role: 'start',
            nowOverride: new Date('2024-01-01T10:04:00'),
            cutoffMinutes: 15
        });
        
        // now = 10:04. cutoff = 15m. earliest = 10:19.
        // next 15-min boundary >= 10:19 is 10:30.
        expect(result.defaultTime).toBe('10:30');
    });
  });

  describe('getTimeConstraints - End Time Pairing', () => {
    it('Defaults to start + 60 mins', () => {
        const result = getTimeConstraints({
            selectedDate: '2024-01-01', // Monday
            weeklyAvailability: normalAvailability,
            role: 'end',
            pairedTime: '10:00', // start time
            nowOverride: new Date('2023-12-31T10:00:00')
        });
        expect(result.defaultTime).toBe('11:00');
    });

    it('Snaps to absolute close time if start + 60 > closeTime', () => {
        const result = getTimeConstraints({
            selectedDate: '2024-01-01', // Monday
            weeklyAvailability: normalAvailability,
            role: 'end',
            pairedTime: '17:30', // start time
            nowOverride: new Date('2023-12-31T10:00:00')
        });
        // Start is 17:30. +60m = 18:30. Close is 18:00.
        expect(result.defaultTime).toBe('18:00');
        expect(result.disabledHours.has(18)).toBe(false); // 18:00 is allowed
    });

    it('Overnight end time pair calculation', () => {
        const result = getTimeConstraints({
            selectedDate: '2024-01-02', // Tuesday
            weeklyAvailability: overnightAvailability,
            role: 'end',
            pairedTime: '23:30', // start time
            nowOverride: new Date('2024-01-01T10:00:00')
        });
        expect(result.defaultTime).toBe('00:30'); // wraps around properly
    });
  });
});
