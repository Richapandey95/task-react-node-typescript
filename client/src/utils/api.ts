import axios from 'axios';
import { encryptObject, decryptObject } from './crypto';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export interface Student {
  _id?: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  courseEnrolled: string;
  password?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

// Encrypt student data before sending (Level 1)
const encryptStudent = (student: Omit<Student, '_id'>): Record<string, string> => {
  return encryptObject(student as Record<string, unknown>);
};

// Decrypt student data received from server (Level 1 decryption)
const decryptStudent = (encryptedStudent: Record<string, string> & { _id?: string }): Student => {
  const { _id, ...rest } = encryptedStudent;
  const decrypted = decryptObject(rest);
  return { _id, ...decrypted } as Student;
};

export const registerStudent = async (student: Omit<Student, '_id'>): Promise<Student> => {
  const encryptedData = encryptStudent(student);
  const response = await axios.post(`${API_BASE}/register`, encryptedData);
  return decryptStudent(response.data.student);
};

export const getAllStudents = async (): Promise<Student[]> => {
  const response = await axios.get(`${API_BASE}/students`);
  return response.data.students.map((s: Record<string, string> & { _id?: string }) => decryptStudent(s));
};

export const updateStudent = async (id: string, student: Partial<Student>): Promise<Student> => {
  const encryptedData = encryptObject(student as Record<string, unknown>);
  const response = await axios.put(`${API_BASE}/student/${id}`, encryptedData);
  return decryptStudent(response.data.student);
};

export const deleteStudent = async (id: string): Promise<void> => {
  await axios.delete(`${API_BASE}/student/${id}`);
};

export const loginStudent = async (credentials: LoginCredentials): Promise<Student> => {
  const encryptedCredentials = encryptObject(credentials as Record<string, unknown>);
  const response = await axios.post(`${API_BASE}/login`, encryptedCredentials);
  return decryptStudent(response.data.student);
};
