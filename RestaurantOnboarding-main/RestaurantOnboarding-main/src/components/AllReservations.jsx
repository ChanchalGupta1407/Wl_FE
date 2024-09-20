import React from "react";

const AllReservations = ({ handleSeeReservations }) => {
  return (
    <div>
      All Reservations
      <buttton onClick={handleSeeReservations}>click</buttton>
    </div>
  );
};

export default AllReservations;
