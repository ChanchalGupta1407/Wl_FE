import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../features/BookingOverview/ui/button';
import Icon from './Icon/Icon';

const steps = [
  {
    title: 'Complete Profile',
    desc: 'Add venue details, address, images and contact info',
  },
  {
    title: 'Add Tables',
    desc: 'Create table layout for customer bookings',
  },
  {
    title: 'Add Amenities',
    desc: 'WiFi, AC, Parking, Music and more',
  },
  {
    title: 'Add Space Types',
    desc: 'Indoor, Outdoor, Rooftop, Private Room',
  },
  {
    title: 'Go Live',
    desc: 'Start receiving bookings instantly',
  },
];

const EntityOnboardingWorkflowModal = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm 
flex items-center justify-center 
z-50 px-4 py-6 overflow-y-auto
"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          initial={{ y: 40, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 40, opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.35 }}
          className="relative w-full max-w-lg 
bg-white rounded-2xl shadow-2xl 
max-h-[90vh] flex flex-col
"
        >
          <button
            onClick={onClose}
            className="absolute top-5 p-0 right-4 z-10 bg-white/80 hover:bg-white rounded-full shadow-md transition"
          >
            <Icon name="CrossGrey" className="w-6 h-6" />
          </button>

          <div className="bg-gradient-to-r from-teal-500 to-cyan-500 text-white px-6 py-2 rounded-t-xl">
            <h2 className="text-2xl font-bold mb-2">Welcome! Let’s Setup Your Venue </h2>
            <p className="text-white/90 text-sm">
              Follow these simple steps to get your venue live and start accepting bookings.
            </p>
          </div>

          <div className="px-6 py-3 overflow-y-auto flex-1">
            <div className="space-y-4">
              {steps.map((step, index) => {
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.08 }}
                    className="flex items-start gap-4 px-4 py-2 rounded-xl border border-gray-100 hover:shadow-md transition bg-gray-50"
                  >
                    <div>
                      <h4 className="font-semibold text-gray-900">{step.title}</h4>
                      <p className="text-sm text-gray-600">{step.desc}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="px-0 pb-1 pt-2.5 flex justify-end">
              <Button
                onClick={onClose}
                className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:opacity-90 text-white font-semibold px-6 py-1 rounded-lg shadow-lg transition"
              >
                Start Setup →
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default EntityOnboardingWorkflowModal;
