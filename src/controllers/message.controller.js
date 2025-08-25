
const getDataUri = require("../../utils/datauri");
const Message = require("../models/Message.model");
const User = require("../models/User.model");
const cloudinary = require('../lib/cloudinary');
const { userSocketMap, io } = require("../../index");
const { getIO, getUserSocketMap } = require("../../socket");


// Get all users except the logged in user
exports.getUserForSidebar = async (req, res) => {
    try {

        const userId = req.user._id;

        const filteredUsers = await User.find({ _id: { $ne: userId } }).select("-password");


        // count number of message not seen

        const unseenMessages = {};
        const promises = filteredUsers.map(async (user) => {
            const messages = await Message.find({ senderId: user._id, receiverId: userId, seen: false });
            if (messages.length > 0) {
                unseenMessages[user._id] = messages.length;
            }

        })

        await Promise.all(promises);
        res.status(201).json({ users: filteredUsers, unseenMessages, success: true });

    } catch (error) {
        console.error('Message error:', error);
        res.status(500).json({ success: false, messages: error.message });
    }
}


// Get all message for selected user
exports.getMessages = async (req, res) => {
    try {
        const { id: selectedUserId } = req.params;

        const myId = req.user._id;

        const message = await Message.find({
            $or: [
                { senderId: myId, receiverId: selectedUserId },
                { senderId: selectedUserId, receiverId: myId },
            ]
        })

        await Message.updateMany({
            senderId: selectedUserId,
            receiverId: myId
        }, { seen: true })

        res.status(200).json({ success: true, messages: message })


    } catch (error) {
        console.error('Message error:', error);
        res.status(500).json({ success: false, messages: error.message });
    }
}



// api to mark  message as seen  using message id
exports.markMessageAsSeen = async (req, res) => {
    try {

        const { id } = req.params;

        await Message.findByIdAndUpdate(id, { seen: true })

        res.status(200).json({ success: true, message: "Message marked as seen" })

    } catch (error) {
        console.error('Message error:', error);
        res.status(500).json({ success: false, messages: error.message });
    }
}


// send message to selected user

exports.sendMessage = async (req, res) => {
    try {

        const { text } = req.body;
        const receiverId = req.params.id;
        const senderId = req.user._id;

        // Check if receiver exists

        const receiver = await User.findById(receiverId);
        if (!receiver) {
            return res.status(404).json({ success: false, message: "Receiver not found" });
        }

        // handle image upload in the chat 

        let imageUrl = null
        const imageFile = req.files && req.files.image ? req.files.image[0] : null

        if (imageFile) {
            const fileUri = getDataUri(imageFile);
            const cloudResponse = await cloudinary.uploader.upload(fileUri);
            imageUrl = cloudResponse.secure_url;
        }


        // // Save message in DB
        const newMessage = await Message.create({
            senderId,
            receiverId,
            text: text || "",
            image: imageUrl,
            seen: false
        });

        await newMessage.save();


        //  Emit the new message to the recevier's socket
        const io = getIO();
        const userSocketMap = getUserSocketMap();
        const receiverSocketId = userSocketMap[receiverId];

        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newMessage", newMessage);
        }

        res.status(201).json({
            success: true,
            message: "Message sent successfully",
            data: newMessage
        });


    } catch (error) {
        console.error('Message error:', error);
        res.status(500).json({ success: false, messages: error.message });
    }
}

