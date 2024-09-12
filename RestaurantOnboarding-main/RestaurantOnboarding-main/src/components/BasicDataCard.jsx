import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";

export default function BasicCard({ count }) {
  return (
    <Card className="w-64 border-[2px] border-red-800" sx={{borderRadius: "6px"}}>
      <CardContent>
        <Typography variant="h6" component="div" sx={{fontWeight: 700}}>
          Total Customers Visited
        </Typography>
        <Typography
          variant="h3"
          component="div"
          className="text-center text-blue-500 font-semibold"
          sx={{fontWeight: 600}}
        >
          {count}
        </Typography>
      </CardContent>
    </Card>
  );
}
