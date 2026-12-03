import User from "../models/userSchema.js";
import bcrypt from "bcrypt";

// generate jwt token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: "30d"
    });
}

// register user
export const registerUserController = async (req, res) => {
    try {
        const {name, email, password} = req.body;

        if(!name || !email || !password) {
            return res.status(400).send({
                success: false,
                message: "Please fill all the fields"
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({email});
        if (existingUser) {
            return res.status(400).send({
                success: false,
                message: "User already exists"
            });
        }

        // hashed password
        const hashedPassword = await bcrypt.hash(password, await bcrypt.genSalt(10));

        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        const token = generateToken(user._id);

        return res.status(201).send({
            success: true,
            message: "User registered successfully",
            user,
            token
        }); 
         
    } catch (error) {
        console.log("Register user error", error);
        return res.status(500).send({
            success: false,
            message: "Internal server error",
            error
        });
    }
}