import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../BookingOverview/ui/dialog';
import Button from '../../components/common/Button';
import Icon from '../../components/Icon/Icon';

const PresencePrompt = ({ isOpen, onClose, onCheckIn, venueName }) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
        <div className="relative h-32 bg-primary/10 flex items-center justify-center">
          <div className="absolute top-4 right-4 text-primary opacity-20">
             <Icon name="Users" className="w-24 h-24" />
          </div>
          <div className="z-10 bg-white p-3 rounded-2xl shadow-sm border border-primary/20">
             <Icon name="Users" className="w-10 h-10 text-primary" />
          </div>
        </div>
        
        <div className="p-6 text-center">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-800">Working at {venueName} today?</DialogTitle>
            <DialogDescription className="text-sm text-gray-500 mt-2">
              Check in to let other WorkLeisure members know you're here. Discover networking opportunities and connect with other professionals in real-time.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-8 flex flex-col gap-3">
            <Button 
              onClick={onCheckIn}
              className="w-full bg-primary white-text py-3 text-lg font-bold rounded-xl shadow-lg transform hover:scale-[1.02] transition active:scale-95"
            >
              Check In Now
            </Button>
            <Button 
              variant="ghost" 
              onClick={onClose}
              className="w-full text-gray-400 font-medium py-2"
            >
              Maybe Later
            </Button>
          </div>

          <p className="mt-6 text-[10px] text-gray-400 italic">
            Your profile is only visible to others while you are checked in today. You can opt-out at any time from the Community tab.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PresencePrompt;
