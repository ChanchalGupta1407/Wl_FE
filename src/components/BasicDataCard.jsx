export default function BasicCard({ title, count }) {
  return (
    <div className="bg-white shadow-md rounded-lg p-4 w-64 ">
      <h2 className="text-xl font-bold mb-2">{title}</h2>
      <div className="relative flex justify-center items-center font-[600] text-red-800 text-[3rem] mt-5">
     {count}
      </div>
    </div>
  );
}
