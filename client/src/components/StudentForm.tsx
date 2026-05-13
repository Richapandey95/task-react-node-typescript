import React, { useState, useEffect } from 'react';
import { registerStudent, updateStudent, Student } from '../utils/api';

interface Props {
  onSuccess: () => void;
  onCancel: () => void;
  editStudent?: Student | null;
}

type StudentFormData = Omit<Student, '_id'>;

const INITIAL_FORM: StudentFormData = {
  fullName: '',
  email: '',
  phoneNumber: '',
  dateOfBirth: '',
  gender: '',
  address: '',
  courseEnrolled: '',
  password: '',
};

const StudentForm: React.FC<Props> = ({ onSuccess, onCancel, editStudent }) => {
  const [form, setForm] = useState<StudentFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<StudentFormData>>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (editStudent) {
      const { _id, ...rest } = editStudent;
      setForm({ ...INITIAL_FORM, ...rest, password: '' });
    }
  }, [editStudent]);

  const validate = (): boolean => {
    const newErrors: Partial<StudentFormData> = {};
    if (!form.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!form.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Invalid email format';
    }
    if (!form.phoneNumber) {
      newErrors.phoneNumber = 'Phone number is required';
    } else if (!/^\+?[\d\s-]{10,}$/.test(form.phoneNumber)) {
      newErrors.phoneNumber = 'Invalid phone number';
    }
    if (!form.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required';
    if (!form.gender) newErrors.gender = 'Gender is required';
    if (!form.address.trim()) newErrors.address = 'Address is required';
    if (!form.courseEnrolled.trim()) newErrors.courseEnrolled = 'Course is required';
    if (!editStudent && !form.password) {
      newErrors.password = 'Password is required';
    } else if (!editStudent && form.password!.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setServerError('');
    try {
      if (editStudent?._id) {
        const updateData = { ...form };
        if (!updateData.password) delete updateData.password;
        await updateStudent(editStudent._id, updateData);
      } else {
        await registerStudent(form);
      }
      onSuccess();
    } catch (err: any) {
      setServerError(err.response?.data?.message || 'Operation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  return (
    <div className="form-container student-form-container">
      <div className="form-header">
        <div className="lock-icon">{editStudent ? '✏️' : '🎓'}</div>
        <h2>{editStudent ? 'Update Student' : 'Student Registration'}</h2>
        <p>{editStudent ? 'Update student details' : 'Register a new student'}</p>
        <div className="encryption-badge">
          <span className="badge-dot"></span>
          2-Level AES Encrypted
        </div>
      </div>

      <form onSubmit={handleSubmit} className="form student-form">
        <div className="form-grid">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="John Doe"
              className={errors.fullName ? 'input-error' : ''}
            />
            {errors.fullName && <span className="error-msg">{errors.fullName}</span>}
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="john@example.com"
              className={errors.email ? 'input-error' : ''}
            />
            {errors.email && <span className="error-msg">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phoneNumber"
              value={form.phoneNumber}
              onChange={handleChange}
              placeholder="+91 98765 43210"
              className={errors.phoneNumber ? 'input-error' : ''}
            />
            {errors.phoneNumber && <span className="error-msg">{errors.phoneNumber}</span>}
          </div>

          <div className="form-group">
            <label>Date of Birth</label>
            <input
              type="date"
              name="dateOfBirth"
              value={form.dateOfBirth}
              onChange={handleChange}
              className={errors.dateOfBirth ? 'input-error' : ''}
            />
            {errors.dateOfBirth && <span className="error-msg">{errors.dateOfBirth}</span>}
          </div>

          <div className="form-group">
            <label>Gender</label>
            <select
              name="gender"
              value={form.gender}
              onChange={handleChange}
              className={errors.gender ? 'input-error' : ''}
            >
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="prefer-not-to-say">Prefer not to say</option>
            </select>
            {errors.gender && <span className="error-msg">{errors.gender}</span>}
          </div>

          <div className="form-group">
            <label>Course Enrolled</label>
            <input
              type="text"
              name="courseEnrolled"
              value={form.courseEnrolled}
              onChange={handleChange}
              placeholder="B.Tech Computer Science"
              className={errors.courseEnrolled ? 'input-error' : ''}
            />
            {errors.courseEnrolled && <span className="error-msg">{errors.courseEnrolled}</span>}
          </div>

          <div className="form-group form-group-full">
            <label>Address</label>
            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="123, Street Name, City, State"
              rows={3}
              className={errors.address ? 'input-error' : ''}
            />
            {errors.address && <span className="error-msg">{errors.address}</span>}
          </div>

          <div className="form-group">
            <label>{editStudent ? 'New Password (leave blank to keep)' : 'Password'}</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              className={errors.password ? 'input-error' : ''}
            />
            {errors.password && <span className="error-msg">{errors.password}</span>}
          </div>
        </div>

        {serverError && <div className="server-error">{serverError}</div>}

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <span className="spinner"></span> : (editStudent ? 'Update Student' : 'Register Student')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default StudentForm;
