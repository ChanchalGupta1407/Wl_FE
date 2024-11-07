export const getCurrentDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const getOneWeekAgoDate = () => {
  const date = new Date();
  date.setDate(date.getDate() - 7);
  return date.toISOString().split("T")[0];
};

export const handleLogout = () => {
  // const reply = window.confirm("Are you sure you want to logout?");

  // console.log(reply);
  if (window.confirm("Are you sure you want to logout?")) {
    localStorage.removeItem("token");
    localStorage.removeItem("User_Data");
    localStorage.removeItem("isSignedIn");
    localStorage.removeItem("expiry");


    // navigate("/signin");
  }
};

export const handleTimeOut = () => {
  alert("Your session has timed out. Please login again. Wait you are being redirected...");

  localStorage.removeItem("token");
  localStorage.removeItem("User_Data");
  localStorage.removeItem("isSignedIn");
  localStorage.removeItem("expiry");

};