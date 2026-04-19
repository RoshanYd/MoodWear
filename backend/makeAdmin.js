require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

const makeAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/moodwear');
        console.log('Connected to DB');

        // We will find the first user in the DB. Or you can specify an email explicitly.
        const user = await User.findOne();

        if (user) {
            user.isAdmin = true;
            await user.save();
            console.log(`Success! User ${user.email} is now an Admin.`);
        } else {
            console.log('No users found in the database. Please register an account on the frontend first!');
        }

        mongoose.disconnect();
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

makeAdmin();