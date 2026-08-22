import mongoose from "mongoose"

const connectDb = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI as string)
        console.log("Mongo DB connection successfully");
    } catch (error) {
        console.log("Mongo DB connection error");
        process.exit(-1);
    }
}

export default connectDb;