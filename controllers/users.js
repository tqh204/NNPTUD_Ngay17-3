let userModel = require("../schemas/users");
let bcrypt = require('bcrypt')
let jwt = require('jsonwebtoken')
let { privateKey } = require('../utils/jwtKeys')

module.exports = {
    CreateAnUser: async function (username, password, email, role, fullName, avatarUrl, status, loginCount) {
        let newItem = new userModel({
            username: username,
            password: password,
            email: email,
            fullName: fullName,
            avatarUrl: avatarUrl,
            status: status,
            role: role,
            loginCount: loginCount
        });
        await newItem.save();
        return newItem;
    },
    GetAllUser: async function () {
        return await userModel
            .find({ isDeleted: false })
    },
    GetUserById: async function (id) {
        try {
            return await userModel
                .find({
                    isDeleted: false,
                    _id: id
                })
        } catch (error) {
            return false;
        }
    },
    QueryLogin: async function (username, password) {
        if (!username || !password) {
            return false;
        }
        let user = await userModel.findOne({
            username: username,
            isDeleted: false
        })
        if (user) {
            if (bcrypt.compareSync(password, user.password)) {
                return jwt.sign({
                    id: user.id
                }, privateKey, {
                    algorithm: 'RS256',
                    expiresIn: '1d'
                })
            } else {
                return false;
            }
        } else {
            return false;
        }
    },
    ChangePassword: async function (userId, oldPassword, newPassword) {
        if (!userId || !oldPassword || !newPassword) {
            return { ok: false, message: "thong tin khong hop le" };
        }
        let user = await userModel.findOne({
            _id: userId,
            isDeleted: false
        })
        if (!user) {
            return { ok: false, message: "nguoi dung khong ton tai" };
        }
        if (!bcrypt.compareSync(oldPassword, user.password)) {
            return { ok: false, message: "mat khau cu khong dung" };
        }
        user.password = newPassword;
        await user.save();
        return { ok: true };
    }
}
