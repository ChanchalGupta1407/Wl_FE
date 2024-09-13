import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";

export default function BasicCard({ count }) {
  return (
    <div className="bg-white shadow-md rounded-lg p-4 w-64 ">
      <h2 className="text-xl font-bold mb-2">Total Customers Visited</h2>
      <div className="relative flex justify-center items-center font-[600] text-red-800 text-[3rem] mt-5">
     18
      </div>
    </div>
  );
}
