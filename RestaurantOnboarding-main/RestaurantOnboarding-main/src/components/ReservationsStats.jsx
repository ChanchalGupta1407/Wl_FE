import React from 'react'

const ReservationsStats = ({handleSeeReservations}) => {
  return (
    <div className="flex justify-center ">
    <div className="mb-5 mx-5 rounded-lg md:w-[75%] w-auto sm:w-[90%] m-2 bg-white ">
      <div className="float-right p-3 text-md font-[600] text-red-800 hover:underline hover:cursor-pointer" onClick={handleSeeReservations}>
        See All Reservations &gt;
        </div>
      <div className="md:flex md:justify-between mb-16 align-middle mt-6">
        <div className="lg:flex lg:justify-evenly ml-20">
          <div className="mx-2 flex justify-center">
            <HourPicker
              label={"From"}
              currentTime={fromHours}
              timeSetter={handleSetFromTime}
            />
          </div>
          <div className="mx-2 flex justify-center">
            <HourPicker
              label={"To"}
              currentTime={toHours}
              timeSetter={handleSetToTime}
            />
          </div>
        </div>
        <div className="lg:flex lg:justify-evenly mr-20">
          <div className="mx-2 flex justify-center">
            <BasicDatePicker date={date} setDate={handleSetDate} />
          </div>
          <div className="mx-2 flex justify-center">
            <button
              className="bg-red-800 hover:bg-red-700 text-white font-semibold py-[2px] px-[10px] rounded-md mx-2 mt-[36px] "
              onClick={handleButtonClick}
            >
              Apply
            </button>
          </div>
        </div>
      </div>
      <div className="sm:flex sm:justify-evenly flex-wrap my-4 mx-10 mb-7">
        <div className="mx-4 my-4 flex justify-center lg:w-[256px] sm:w-[225px] md:w-[200px] w-[256px] shadow-2xl transition-transform transform hover:scale-105">
          <UsageCard
            title={"Occupied"}
            percentage={(occupiedSeats / totalSeats) * 100}
            count={occupiedSeats}
            color={"#94a3b8"}
          />
        </div>
        <div className="mx-4 my-4 flex justify-center lg:w-[256px] sm:w-[225px] md:w-[200px] w-[256px] shadow-2xl transition-transform transform hover:scale-105 h-[200px]">
          <UsageCard
            title={"Vacant"}
            percentage={(vacantSeats / totalSeats) * 100}
            count={vacantSeats}
            color={"#84cc16"}
            className="lg"
          />
        </div>
        <div className="mx-4 my-4 flex justify-center lg:w-[256px] sm:w-[225px] md:w-[200px] w-[256px] shadow-2xl transition-transform transform hover:scale-105 h-[200px]">
          <BasicCard count={17} />
        </div>
        <div className="mx-4 my-4 flex lg:w-[256px] sm:w-[225px] w-[256px] md:w-[200px] shadow-2xl transition-transform transform hover:scale-105 h-[200px]">
          <SeatManagementCard clickHandler={handleDetailsClick} />
        </div>
      </div>
    </div>
  </div>
  )
}

export default ReservationsStats
