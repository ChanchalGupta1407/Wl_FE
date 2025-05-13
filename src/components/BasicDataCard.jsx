export default function BasicCard({ title, count }) {
  return (
    <div className="">
      <h2 className="text-xl font-bold mb-2">{title}</h2>
      <div className="relative flex justify-center items-center font-[600] text-color text-[3rem] mt-5">
     {count}
      </div>
    </div>
  );
}