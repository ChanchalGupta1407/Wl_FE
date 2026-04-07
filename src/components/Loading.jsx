import Loader from './common/Loader';

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white/90 backdrop-blur-md transition-all duration-500">
      <Loader size="xl" variant="branded" />
    </div>
  );
}
