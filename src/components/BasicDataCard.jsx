export default function BasicCard({ count }) {
  return (
    <div className="bg-white shadow-md rounded-lg p-4 w-64 ">
      <h2 className="text-xl font-bold mb-2"></h2>
      <div className="relative flex justify-center items-center font-[600] text-[#20B08E] text-[3rem] mt-5">
     {count}
      </div>
    </div>
  );
}
