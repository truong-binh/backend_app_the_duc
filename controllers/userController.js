import User from "../models/User.js";
import bcrypt from "bcryptjs";

export const registerUser = async (req, res) => {
    try {
        const { name, email, password, age, height, weight, gender } = req.body;
        const existing = await User.findOne({ email });
        if (existing)
            return res.status(400).json({ message: "Email đã tồn tại" });

        const hashed = await bcrypt.hash(password, 10);
        const user = new User({
            name,
            email,
            password: hashed,
            age,
            height,
            weight,
            gender,
        });
        await user.save();
        res.status(201).json({ message: "Đăng ký thành công", user });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user)
            return res
                .status(404)
                .json({ message: "Không tìm thấy người dùng" });

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return res.status(401).json({ message: "Sai mật khẩu" });

        res.status(200).json({
            message: "Đăng nhập thành công",
            userId: user._id,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
