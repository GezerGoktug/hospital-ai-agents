import mongoose from "mongoose";

const connectionSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true
    },
    provider: {
        type: String,
        required: true
    },
    scopes: {
        type: [String],
        default: []
    },
    accessToken: {
        type: String
    },
    refreshToken: {
        type: String
    }
})

export const Connection = mongoose.model("Connection", connectionSchema);