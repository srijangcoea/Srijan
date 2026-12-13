import mongoose from 'mongoose';

export const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri || /[?&](?:(?:tls|ssl)=false|tlsInsecure=true|tlsAllowInvalid(?:Certificates|Hostnames)=true)/i.test(uri)) return false;
  try {
    await mongoose.connect(uri, {
      tls: true, serverSelectionTimeoutMS: 5000, autoIndex: false, autoCreate: false,
    });
    return true;
  } catch {
    console.error('MongoDB connection failed');
    return false;
  }
};

export const checkDBConnection = () => mongoose.connection.readyState === 1;
