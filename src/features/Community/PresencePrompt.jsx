import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../BookingOverview/ui/dialog';
import Button from '../../components/common/Button';
import Icon from '../../components/Icon/Icon';

const PresencePrompt = ({ isOpen, onClose, onCheckIn, venueName }) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
        <div className="relative h-40 bg-gradient-to-br from-[#1EA181] to-[#20B08E] flex items-center justify-center overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16"></div>
          <div className="z-10 bg-white/10 backdrop-blur-xl p-4 rounded-3xl shadow-2xl border border-white/20 transform hover:scale-110 transition-transform duration-500">
             <Icon name="Users" className="w-12 h-12 text-white" />
          </div>
          <div className="absolute bottom-4 left-6 flex items-center gap-1.5 bg-emerald-400/20 backdrop-blur-md px-3 py-1 rounded-full border border-emerald-400/30">
            <span className="w-1.5 h-1.5 bg-emerald-200 rounded-full animate-pulse shadow-[0_0_8px_rgba(167,243,208,0.8)]"></span>
            <span className="text-[10px] font-black text-white uppercase tracking-widest">Live Networking</span>
          </div>
        </div>
        
        <div className="p-8 text-center">
          <DialogHeader>
            <DialogTitle className="text-3xl font-black text-slate-800 tracking-tight leading-tight">Working at <span className="text-[#20B08E]">{venueName}</span> today?</DialogTitle>
            <DialogDescription className="text-sm text-slate-500 mt-3 font-medium leading-relaxed">
              Check in to let other WorkLeisure members know you're here. Discover networking opportunities and connect with other professionals in real-time.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-10 flex flex-col gap-3">
            <Button 
              onClick={onCheckIn}
              className="w-full bg-[#20B08E] text-white py-4 text-sm font-black uppercase tracking-widest rounded-xl shadow-xl shadow-[#20B08E]/20 transform hover:scale-[1.02] hover:translate-y-[-2px] transition-all active:scale-95"
            >
              Check In Now
            </Button>
            <Button 
              variant="ghost" 
              onClick={onClose}
              className="w-full text-slate-400 font-bold py-2 hover:bg-slate-50 rounded-xl transition-all"
            >
              Maybe Later
            </Button>
          </div>

          <div className="mt-8 flex items-center justify-center gap-2 py-3 px-4 bg-slate-50 rounded-2xl border border-slate-100">
             <Icon name="SecuredPayment" className="w-4 h-4 text-[#20B08E]" />
             <p className="text-[10px] text-slate-400 font-bold italic leading-tight">
               Your profile is only visible to others while you are checked in today.
             </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PresencePrompt;
