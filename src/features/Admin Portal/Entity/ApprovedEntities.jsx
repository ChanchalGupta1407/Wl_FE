// import { useDispatch, useSelector } from "react-redux";
// import {
//   Container,
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
//   Paper,
//   Switch,
// } from "@mui/material";
// import ContainerHeader from "../features/ContainerHeader";
// import { setStatusEntity } from "../Redux/EntityAdminSlice";
// // import { setStatusEntity } from "../Redux/EntityAdminSlice";

// function ApprovedEntitys() {
//     const dispatch = useDispatch();

//   const approvedEntitys = useSelector(
//     (state) => state.entities.approvedEntitys
//   );
//   const searchValue = useSelector((state) => state.entities.searchValue);

//   const filteredEntitys = approvedEntitys.filter((entity) =>
//     entity.name.toLowerCase().includes(searchValue.toLowerCase())
//   );

//   const handleToggle = (id)=>{
//         dispatch(setStatusEntity(id))
//   }

//   return (
//     <Container>

//       <ContainerHeader
//         title="Approved Entity"
//         placeholder="Search Entity/Cafe"
//       ></ContainerHeader>
//       <TableContainer component={Paper}>
//         <Table>
//           <TableHead>
//             <TableRow>
//               <TableCell sx={{ fontWeight: "bold" }}>Entity Name</TableCell>
//               <TableCell sx={{ fontWeight: "bold" }}>Location</TableCell>
//               <TableCell sx={{ fontWeight: "bold" }}>Owner Name</TableCell>
//               <TableCell sx={{ fontWeight: "bold" }}>
//                 Activate/Deactivate
//               </TableCell>
//             </TableRow>
//           </TableHead>
//           <TableBody>
//             {filteredEntitys.map((Entity) => (
//               <TableRow key={Entity.id}
//               sx={{ backgroundColor: Entity.active ? "inherit" : "#f8d7da" }}
//               >
//                 <TableCell sx={{ fontWeight: "bold" }}>
//                   {Entity.name}
//                 </TableCell>
//                 <TableCell >{Entity.location}</TableCell>
//                 <TableCell>{Entity.owner}</TableCell>
//                 <TableCell>
//                   <Switch
//                    checked={Entity.active}
//                    variant="contained"
//                    color={Entity.active ? "success" : "default"}
//                    sx={{ maxWidth: { xs: "100%", sm: "auto" } }}
//                    onChange={() => handleToggle(Entity.id)}
//                    inputProps={{ "aria-label": "controlled" }}
//                   >
//                   </Switch>
//                 </TableCell>
//               </TableRow>
//             ))}
//           </TableBody>
//         </Table>
//       </TableContainer>
//     </Container>
//   );
// }

// export default ApprovedEntitys;
