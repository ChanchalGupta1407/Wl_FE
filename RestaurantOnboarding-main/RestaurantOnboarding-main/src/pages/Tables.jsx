import TableDemo from "../components/MyTables";

const Tables = () => {
    return (
        <div className="w-full h-full min-h-screen bg-gray-100 ">
            <div className="sticky top-0 z-50 bg-white shadow-xl border-b-1s border-t-2 border-r-2 pb-4 ">
                <h2 className="text-3xl text-black text-center font-bold pt-3 mb-4">
                    Reservation Management
                </h2>
            </div>
            <div className="flex justify-center bg-gray-100 ">
                <div className=" mt-14 bg-white p-10 rounded-lg">
                    <TableDemo />
                </div>
            </div>
        </div>

    )
}

export default Tables;