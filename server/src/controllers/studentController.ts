import { Request, Response } from 'express';
import Student, { IStudent } from '../models/Student';
import {
  processObjectIncoming,
  processObjectOutgoing,
  decryptToPlaintext,
  decryptFromDb,
} from '../utils/crypto';

// Helper: convert Mongoose doc to plain object for outgoing processing
const toPlainObject = (doc: IStudent): Record<string, unknown> => ({
  _id: doc._id.toString(),
  fullName: doc.fullName,
  email: doc.email,
  phoneNumber: doc.phoneNumber,
  dateOfBirth: doc.dateOfBirth,
  gender: doc.gender,
  address: doc.address,
  courseEnrolled: doc.courseEnrolled,
});

// POST /api/register
export const registerStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { fullName, email, phoneNumber, dateOfBirth, gender, address, courseEnrolled, password } = req.body;

    // All fields arrive as Level-1 encrypted strings
    // Process incoming: decrypt Level-1 → re-encrypt Level-2 for storage
    const encrypted = processObjectIncoming(
      { fullName, email, phoneNumber, dateOfBirth, gender, address, courseEnrolled, password },
    );

    // Check for existing email (compare decrypted values)
    const existingStudents = await Student.find();
    for (const s of existingStudents) {
      const existingEmail = decryptFromDb(s.email);
      const incomingEmail = decryptToPlaintext(email);
      if (existingEmail === incomingEmail) {
        res.status(409).json({ message: 'A student with this email already exists' });
        return;
      }
    }

    const student = await Student.create(encrypted);

    // Outgoing: decrypt Level-2 → re-encrypt Level-1 for frontend
    const outgoing = processObjectOutgoing(toPlainObject(student), []);
    res.status(201).json({ message: 'Student registered successfully', student: outgoing });
  } catch (err: any) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Internal server error', error: err.message });
  }
};

// GET /api/students
export const getAllStudents = async (_req: Request, res: Response): Promise<void> => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });

    // For each student, process outgoing: Level-2 → Level-1 encrypted
    const outgoing = students.map(s => processObjectOutgoing(toPlainObject(s), []));
    res.status(200).json({ students: outgoing });
  } catch (err: any) {
    console.error('Get all error:', err);
    res.status(500).json({ message: 'Internal server error', error: err.message });
  }
};

// PUT /api/student/:id
export const updateStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const fields = req.body;

    // Filter out empty password
    const filteredFields: Record<string, string> = {};
    for (const key in fields) {
      if (fields[key]) filteredFields[key] = fields[key];
    }

    // Process incoming fields
    const encrypted = processObjectIncoming(filteredFields);

    const updated = await Student.findByIdAndUpdate(id, encrypted, { new: true });
    if (!updated) {
      res.status(404).json({ message: 'Student not found' });
      return;
    }

    const outgoing = processObjectOutgoing(toPlainObject(updated), []);
    res.status(200).json({ message: 'Student updated successfully', student: outgoing });
  } catch (err: any) {
    console.error('Update error:', err);
    res.status(500).json({ message: 'Internal server error', error: err.message });
  }
};

// DELETE /api/student/:id
export const deleteStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const deleted = await Student.findByIdAndDelete(id);
    if (!deleted) {
      res.status(404).json({ message: 'Student not found' });
      return;
    }
    res.status(200).json({ message: 'Student deleted successfully' });
  } catch (err: any) {
    console.error('Delete error:', err);
    res.status(500).json({ message: 'Internal server error', error: err.message });
  }
};

// POST /api/login
export const loginStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email: encEmail, password: encPassword } = req.body;

    // Decrypt incoming Level-1 to get plaintext credentials
    const incomingEmail = decryptToPlaintext(encEmail);
    const incomingPassword = decryptToPlaintext(encPassword);

    // Find all students and compare decrypted emails
    const students = await Student.find();
    let matchedStudent: IStudent | null = null;

    for (const s of students) {
      const dbEmail = decryptFromDb(s.email);
      if (dbEmail === incomingEmail) {
        matchedStudent = s;
        break;
      }
    }

    if (!matchedStudent) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    // Compare decrypted passwords
    const dbPassword = decryptFromDb(matchedStudent.password);
    if (dbPassword !== incomingPassword) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    // Return student data encrypted at Level-1 for frontend
    const outgoing = processObjectOutgoing(toPlainObject(matchedStudent), []);
    res.status(200).json({ message: 'Login successful', student: outgoing });
  } catch (err: any) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Internal server error', error: err.message });
  }
};
