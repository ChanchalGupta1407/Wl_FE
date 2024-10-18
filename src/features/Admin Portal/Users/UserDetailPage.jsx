// /* eslint-disable react/prop-types */
// import { Card, CardContent, Typography, Avatar, Grid } from "@mui/material";

// import { useParams } from "react-router-dom";
// import { useGetUserByIdQuery } from "../../Redux/userApi";

// function UserDetailPage() {
//  const {id} = useParams();
//   const { data: userDetail, isLoading, error } = useGetUserByIdQuery(id);
//   console.log(userDetail);

//   console.log(userDetail);

//   if (isLoading) return <p>Loading...</p>;
//   if (error) return <p>Error: {error.message}</p>;

//   const {
//     firstName,
//     lastName,
//     maidenName,
//     age,
//     gender,
//     email,
//     phone,
//     birthDate,
//     image,
//     address,
//     company,
//     university,
//     bloodGroup,
//     eyeColor,
//     hair,
//     bank,
//   } = userDetail;

//   return (
//     <Card sx={{ maxWidth: 800, margin: "auto", padding: 2 }}>
//       <Grid container spacing={2}>
//         {/* User Info Section */}
//         <Grid item xs={12} sm={4}>
//           <Avatar
//             alt={firstName + " " + lastName}
//             src={image}
//             sx={{ width: 128, height: 128, marginBottom: 2 }}
//           />
//           <Typography variant="h5" gutterBottom>
//             {firstName} {maidenName} {lastName}
//           </Typography>
//           <Typography variant="subtitle1">{email}</Typography>
//           <Typography variant="subtitle1">{phone}</Typography>
//         </Grid>

//         {/* Personal Details */}
//         <Grid item xs={12} sm={8}>
//           <CardContent>
//             <Typography variant="h6" gutterBottom>
//               Personal Information
//             </Typography>
//             <Typography variant="body1">
//               <strong>Age:</strong> {age}
//             </Typography>
//             <Typography variant="body1">
//               <strong>Gender:</strong> {gender}
//             </Typography>
//             <Typography variant="body1">
//               <strong>Birth Date:</strong> {new Date(birthDate).toDateString()}
//             </Typography>
//             <Typography variant="body1">
//               <strong>Blood Group:</strong> {bloodGroup}
//             </Typography>
//             <Typography variant="body1">
//               <strong>Eye Color:</strong> {eyeColor}
//             </Typography>
//             <Typography variant="body1">
//               <strong>Hair:</strong> {hair.color} ({hair.type})
//             </Typography>
//           </CardContent>
//         </Grid>

//         {/* Address and Company Details */}
//         <Grid item xs={12}>
//           <CardContent>
//             <Typography variant="h6" gutterBottom>
//               Address
//             </Typography>
//             <Typography variant="body1">
//               {address.address}, {address.city}, {address.state} {address.postalCode}
//             </Typography>
//             <Typography variant="body1">{address.country}</Typography>

//             <Typography variant="h6" gutterBottom style={{ marginTop: 16 }}>
//               Company
//             </Typography>
//             <Typography variant="body1">
//               <strong>Company Name:</strong> {company.name}
//             </Typography>
//             <Typography variant="body1">
//               <strong>Title:</strong> {company.title}
//             </Typography>
//             <Typography variant="body1">
//               <strong>Department:</strong> {company.department}
//             </Typography>
//             <Typography variant="body1">
//               <strong>Location:</strong> {company.address.city}, {company.address.state}
//             </Typography>
//           </CardContent>
//         </Grid>

//         {/* University and Bank Info */}
//         <Grid item xs={12}>
//           <CardContent>
//             <Typography variant="h6" gutterBottom>
//               Education and Bank Info
//             </Typography>
//             <Typography variant="body1">
//               <strong>University:</strong> {university}
//             </Typography>
//             <Typography variant="body1">
//               <strong>Bank Card:</strong> {bank.cardType} ({bank.cardNumber})
//             </Typography>
//             <Typography variant="body1">
//               <strong>Card Expiry:</strong> {bank.cardExpire}
//             </Typography>
//             <Typography variant="body1">
//               <strong>Currency:</strong> {bank.currency}
//             </Typography>
//           </CardContent>
//         </Grid>
//       </Grid>
//     </Card>
//   );
// }

// export default UserDetailPage;



