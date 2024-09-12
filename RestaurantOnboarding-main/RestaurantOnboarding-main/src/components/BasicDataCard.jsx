import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";

export default function BasicCard({ count }) {
  return (
    <Card className="w-64 rounded-2xl">
      <CardContent>
        <Typography variant="h5" component="div">
          Total Customers Visited
        </Typography>
        <Typography
          variant="h4"
          component="div"
          className="text-center text-blue-500"
        >
          {count}
        </Typography>
      </CardContent>
    </Card>
  );
}
