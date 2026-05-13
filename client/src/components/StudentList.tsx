import React, { useState, useEffect } from 'react';
import { getAllStudents, deleteStudent, Student } from '../utils/api';

interface Props {
  onEdit: (student: Student) => void;
  refreshTrigger: number;
}

const StudentList: React.FC<Props> = ({ onEdit, refreshTrigger }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAllStudents();
      setStudents(data);
    } catch (err: any) {
      setError('Failed to load students. Is the server running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [refreshTrigger]);

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;
    setDeletingId(id);
    try {
      await deleteStudent(id);
      setStudents(students.filter(s => s._id !== id));
    } catch {
      setError('Failed to delete student.');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredStudents = students.filter(s =>
    s.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.courseEnrolled?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="loading-container">
      <div className="loading-spinner"></div>
      <p>Decrypting student records...</p>
    </div>
  );

  return (
    <div className="list-container">
      <div className="list-header">
        <div>
          <h2>Student Records</h2>
          <p>{students.length} students registered</p>
        </div>
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search students..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {error && <div className="server-error">{error}</div>}

      {filteredStudents.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🎓</div>
          <p>{searchTerm ? 'No students match your search' : 'No students registered yet'}</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="students-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Course</th>
                <th>Gender</th>
                <th>Date of Birth</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student, index) => (
                <tr key={student._id}>
                  <td>{index + 1}</td>
                  <td>
                    <div className="student-name">
                      <div className="avatar">{student.fullName?.charAt(0).toUpperCase()}</div>
                      {student.fullName}
                    </div>
                  </td>
                  <td>{student.email}</td>
                  <td>{student.phoneNumber}</td>
                  <td><span className="course-tag">{student.courseEnrolled}</span></td>
                  <td>{student.gender}</td>
                  <td>{student.dateOfBirth}</td>
                  <td>
                    <div className="action-btns">
                      <button
                        className="btn-edit"
                        onClick={() => onEdit(student)}
                        title="Edit student"
                      >
                        ✏️
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => handleDelete(student._id!, student.fullName)}
                        disabled={deletingId === student._id}
                        title="Delete student"
                      >
                        {deletingId === student._id ? '...' : '🗑️'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default StudentList;
