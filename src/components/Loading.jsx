export default function Loading() {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center">
      <img
        className="w-1/2 h-1/2 object-contain"
        src="https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/loadinglogo.gif"
        alt="Loading..."
      />
    </div>
  );
}
