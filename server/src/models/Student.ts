import mongoose, { Document, Schema } from 'mongoose';

// All string fields are stored as Level-2 AES encrypted ciphertext in MongoDB
export interface IStudent extends Document {
  fullName: string;       // encrypted
  email: string;          // encrypted
  phoneNumber: string;    // encrypted
  dateOfBirth: string;    // encrypted
  gender: string;         // encrypted
  address: string;        // encrypted
  courseEnrolled: string; // encrypted
  password: string;       // encrypted (AES - not bcrypt, as per task spec)
  createdAt: Date;
  updatedAt: Date;
}

const StudentSchema = new Schema<IStudent>(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phoneNumber: { type: String, required: true },
    dateOfBirth: { type: String, required: true },
    gender: { type: String, required: true },
    address: { type: String, required: true },
    courseEnrolled: { type: String, required: true },
    password: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IStudent>('Student', StudentSchema);
