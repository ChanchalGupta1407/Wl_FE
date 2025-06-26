const Booking = require("../models/booking.model");
const {createBookingNotification, notifyBookingStatusChange} = require("../services/notification.services");
 
exports.addBooking = async function (req, res) {
  try {
    const {
      user_id,
      img,
      place_id,
      booking_type,
      booked_for,
      booking_start_time,
      booking_end_time,
      duration,
      table_no,
      no_of_guests,
      booking_purpose
    } = req.body;
 
    const newBooking = new Booking({
      user_id,
      img,
      place_id,
      booking_type,
      booked_for,
      booking_start_time,
      booking_end_time,
      duration,
      table_no,
      no_of_guests,
      booking_purpose,
      booking_status: "pending"
    });
 
    await newBooking.save();
 
    // Populate user data
    const populatedBooking = await Booking.findById(newBooking._id)
      .populate("user_id", "name img")
      .populate("place_id", "place_name");
 
    // Emit to all connected clients
    const io = req.app.get("io");
    io.emit("new-booking", {
      booking: populatedBooking
    });
 
    return res.status(201).json({
      success: true,
      msg: "Booking created successfully",
      data: populatedBooking
    });
  } catch (err) {
    console.error("Add booking error:", err);
    return res.status(500).send("Server Error");
  }
};
 
 
exports.getBookings = async function (req, res) {
    try {
        const bookings = await Booking.find()
            .populate('user_id', 'name email')
            .populate('place_id', 'place_name place_address');
 
        res.status(200).json({
            success: true,
            message: "Fetched all Bookings.",
            data: bookings
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server Error",
            error: error.message
        })
    }
};
 
exports.getBookingById = async function (req, res) {
    try {
        const booking_id = req.params.id;
        const booking = await Booking.findById(booking_id)
            .populate('user_id', 'name email')
            .populate('place_id', 'place_name place_address');
 
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }
 
        res.status(200).json({
            success: true,
            body: booking
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server Error",
            error: error.message
        })
    }
};
 
exports.getBookingByUser = async function (req, res) {
    try {
        const { userId } = req.params;
 
        const userBookings = await Booking.findOne({ user_id: userId })
            .populate('place_id', 'place_name place_address');
 
        if (userBookings.length === 0) {
            return res.status(400).json({ msg: 'No booking Found.' });
        }
 
        res.status(200).json({
            success: true,
            msg: "User's booking fetched",
            data: userBookings
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server Error",
            error: error.message
        })
    }
};
 
exports.getPrevBookings = async function (req, res) {
    try {
        const { userId } = req.params;
 
        const currentDate = new Date().toISOString().split('T')[0];
 
        const prevBookings = await Booking.find({
            user_id: userId,
            booking_end_time: { $lt: currentDate }
        }).populate('place_id', 'place_name place_address');
 
        if (prevBookings.length === 0) {
             res.status(200).json({
                success: true,
                message: "No record found",
                data: prevBookings,
            });
        }else{
             res.status(200).json({
                success: true,
                message: "Fetched all the previous bookings",
                data: prevBookings,
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server Error",
            error: error.message
        })
    }
};
 
 
exports.getUpcomingBookings = async function (req, res) {
    try {
        const { userId } = req.params;
 
        const currentDate = new Date().toISOString().split('T')[0];
 
        const upcomingBookings = await Booking.find({
            user_id: userId,
            booking_start_time: { $gt: currentDate }
        }).populate('place_id', 'place_name place_address');
 
        if (upcomingBookings.length === 0) {
            return res.status(404).json({ msg: 'No upcoming bookings found' });
        }
 
        res.status(200).json({
            status: true,
            message: "Fetched Upcoming Booking",
            data: upcomingBookings
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Sever Error Falied to update bookings",
            error: err.message
        });
    }
};
 
exports.updateBookingStatus = async function (req, res) {
    try {
        const { bookingId } = req.params;
        const { status } = req.body;
 
        const updatedBooking = await Booking.findByIdAndUpdate(bookingId, { status: status }, { new: true });
 
        await notifyBookingStatusChange(updatedBooking.user_id, updatedBooking._id, status);
 
        res.status(200).json({ booking: updatedBooking });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
