import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Book } from '../types/Book';
import { API_BASE_URL } from '../config/api';

const API_BASE = API_BASE_URL;

const emptyBook: Book = {
  bookID: 0,
  title: '',
  author: '',
  publisher: '',
  isbn: '',
  classification: '',
  category: '',
  pageCount: 1,
  price: 0,
};

function AdminBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [formData, setFormData] = useState<Book>(emptyBook);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const loadBooks = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/books?pageSize=1000&pageNum=1`);
      if (!response.ok) {
        throw new Error(`Load failed (${response.status})`);
      }
      const data = await response.json();
      setBooks(data.books ?? []);
      setErrorMessage('');
    } catch {
      setErrorMessage('Cannot load books from backend. Start Bookstore.API on port 5000.');
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (name === 'price') {
      setFormData({ ...formData, price: value === '' ? 0 : Number(value) });
    } else if (name === 'pageCount' || name === 'bookID') {
      setFormData({ ...formData, [name]: Number(value) });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setErrorMessage('');

    try {
      if (isEditing) {
        const response = await fetch(`${API_BASE}/api/books/${formData.bookID}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        if (!response.ok) {
          throw new Error(`Update failed (${response.status})`);
        }
        setMessage('Book updated successfully.');
      } else {
        const response = await fetch(`${API_BASE}/api/books`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        if (!response.ok) {
          throw new Error(`Add failed (${response.status})`);
        }
        setMessage('Book added successfully.');
      }

      setFormData(emptyBook);
      setIsEditing(false);
      await loadBooks();
    } catch {
      setErrorMessage('Could not save book. Check backend server and required fields.');
    }
  };

  const startEdit = (book: Book) => {
    setFormData(book);
    setIsEditing(true);
  };

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm('Delete this book?');
    if (!confirmed) return;

    setMessage('');
    setErrorMessage('');
    try {
      const response = await fetch(`${API_BASE}/api/books/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error(`Delete failed (${response.status})`);
      }
      setMessage('Book deleted successfully.');
      await loadBooks();
    } catch {
      setErrorMessage('Could not delete book. Verify backend is running and reachable.');
    }
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="mb-0">Admin Books</h1>
        <Link to="/" className="btn btn-outline-secondary">
          Back to Store
        </Link>
      </div>
      {message && <div className="alert alert-success">{message}</div>}
      {errorMessage && <div className="alert alert-danger">{errorMessage}</div>}

      <form onSubmit={handleSubmit} className="mb-4">
        <div className="row g-2">
          <div className="col-md-6"><input className="form-control" name="title" placeholder="Title" value={formData.title} onChange={handleChange} required /></div>
          <div className="col-md-6"><input className="form-control" name="author" placeholder="Author" value={formData.author} onChange={handleChange} required /></div>
          <div className="col-md-6"><input className="form-control" name="publisher" placeholder="Publisher" value={formData.publisher} onChange={handleChange} required /></div>
          <div className="col-md-6"><input className="form-control" name="isbn" placeholder="ISBN" value={formData.isbn} onChange={handleChange} required /></div>
          <div className="col-md-6"><input className="form-control" name="classification" placeholder="Classification" value={formData.classification} onChange={handleChange} required /></div>
          <div className="col-md-6"><input className="form-control" name="category" placeholder="Category" value={formData.category} onChange={handleChange} required /></div>
          <div className="col-12">
            <label className="form-label mb-1">Price (USD)</label>
            <div className="input-group">
              <span className="input-group-text">$</span>
              <input
                className="form-control"
                type="number"
                step="0.01"
                min="0"
                name="price"
                placeholder="Enter price in USD"
                value={formData.price === 0 ? '' : formData.price}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary mt-3">
          {isEditing ? 'Update Book' : 'Add Book'}
        </button>
      </form>

      <table className="table table-striped">
        <thead>
          <tr>
            <th>Title</th>
            <th>Author</th>
            <th>Category</th>
            <th>Price</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {books.map((b) => (
            <tr key={b.bookID}>
              <td>{b.title}</td>
              <td>{b.author}</td>
              <td>{b.category}</td>
              <td>${b.price.toFixed(2)}</td>
              <td>
                <button className="btn btn-sm btn-warning me-2" onClick={() => startEdit(b)}>Edit</button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(b.bookID)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminBooksPage;