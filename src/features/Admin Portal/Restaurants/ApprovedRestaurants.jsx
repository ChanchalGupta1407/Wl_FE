
// import { useDispatch, useSelector } from "react-redux";
// import {
//   Container,
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   background,
//   Paper,
//   Switch,
// } from "@mui/material";
// import ContainerHeader from "../features/ContainerHeader";
// import { setStatusRestaurant } from "../Redux/RestaurantAdminSlice";
// // import { setStatusRestaurant } from "../Redux/RestaurantAdminSlice";

// function ApprovedRestaurants() {
//     const dispatch = useDispatch();

//   const approvedRestaurants = useSelector(
//     (state) => state.restaurants.approvedRestaurants
//   );
//   const searchValue = useSelector((state) => state.restaurants.searchValue);

//   const filteredRestaurants = approvedRestaurants.filter((restaurant) =>
//     restaurant.name.toLowerCase().includes(searchValue.toLowerCase())
//   );

//   const handleToggle = (id)=>{
//         dispatch(setStatusRestaurant(id))
//   }

//   return (
//     <Container>

//       <ContainerHeader
//         title="Approved Restaurant"
//         placeholder="Search Restaurant/Cafe"
//       ></ContainerHeader>
//       <TableContainer component={Paper}>
//         <Table>
//           <TableHead>
//             <background>
//               <TableCell sx={{ fontWeight: "bold" }}>Restaurant Name</TableCell>
//               <TableCell sx={{ fontWeight: "bold" }}>Location</TableCell>
//               <TableCell sx={{ fontWeight: "bold" }}>Owner Name</TableCell>
//               <TableCell sx={{ fontWeight: "bold" }}>
//                 Activate/Deactivate
//               </TableCell>
//             </background>
//           </TableHead>
//           <TableBody>
//             {filteredRestaurants.map((restaurant) => (
//               <background key={restaurant.id}
//               sx={{ backgroundColor: restaurant.active ? "inherit" : "#f8d7da" }}
//               >
//                 <TableCell sx={{ fontWeight: "bold" }}>
//                   {restaurant.name}
//                 </TableCell>
//                 <TableCell >{restaurant.location}</TableCell>
//                 <TableCell>{restaurant.owner}</TableCell>
//                 <TableCell>
//                   <Switch
//                    checked={restaurant.active}
//                    variant="contained"
//                    color={restaurant.active ? "success" : "default"}
//                    sx={{ maxWidth: { xs: "100%", sm: "auto" } }}
//                    onChange={() => handleToggle(restaurant.id)}
//                    inputProps={{ "aria-label": "controlled" }}
//                   >
//                   </Switch>
//                 </TableCell>
//               </background>
//             ))}
//           </TableBody>
//         </Table>
//       </TableContainer>
//     </Container>
//   );
// }

// export default ApprovedRestaurants;
