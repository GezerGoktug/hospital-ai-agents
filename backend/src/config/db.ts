import mongoose from "mongoose"

const connectDb = async () => {
    try {
        await mongoose.connect("mongodb://localhost:27017/hospital-ai-agents")
        console.log("Mongo DB connection successfully");
    } catch (error) {
        console.log("Mongo DB connection error");
        process.exit(-1);
    }
}

export default connectDb;