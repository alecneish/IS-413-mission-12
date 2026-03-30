import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import type { Book } from '../types/Book';
import { useCart } from '../context/CartContext';
import { API_BASE_URL } from '../config/api';

const API_BASE = API_BASE_URL;

function BookList() {
  const [books, setBooks] = useState<Book[]>([]);
  const [pageNum, setPageNum] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBooks, setTotalBooks] = useState(0);
  const [sortByTitle, setSortByTitle] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [apiError, setApiError] = useState('');

  const { addToCart, cartTotal, cartQuantity } = useCart();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Restore page from URL params when returning from cart
  useEffect(() => {
    const page = searchParams.get('page');
    if (page) {
      setPageNum(Number(page));
    }
  }, []);

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/books/categories`);
        if (!response.ok) {
          throw new Error(`Categories request failed (${response.status})`);
        }
        const data = await response.json();
        setCategories(data);
      } catch {
        setApiError('Could not connect to backend API. Make sure Bookstore.API is running on port 5000.');
      }
    };
    fetchCategories();
  }, []);

  // Fetch books when filters change
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const sortParam = sortByTitle ? '&sortBy=title' : '';
        const categoryParam = selectedCategory
          ? `&category=${encodeURIComponent(selectedCategory)}`
          : '';
        const response = await fetch(
          `${API_BASE}/api/books?pageSize=${pageSize}&pageNum=${pageNum}${sortParam}${categoryParam}`
        );
        if (!response.ok) {
          throw new Error(`Books request failed (${response.status})`);
        }
        const data = await response.json();

        setBooks(data.books ?? []);
        setTotalPages(data.totalPages ?? 1);
        setTotalBooks(data.totalBooks ?? 0);
        setApiError('');
      } catch {
        setApiError('Could not load books. Verify backend is running at http://localhost:5000.');
      }
    };
    fetchBooks();

    // Keep URL in sync for "Continue Shopping" return
    setSearchParams({ page: String(pageNum) }, { replace: true });
  }, [pageNum, pageSize, sortByTitle, selectedCategory]);

  // Reset to page 1 when page size changes
  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPageNum(1);
  };

  // Toggle sort by title
  const handleSortToggle = () => {
    setSortByTitle(!sortByTitle);
    setPageNum(1);
  };

  // Handle category filter change
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setPageNum(1);
  };

  // Navigate to cart, passing current URL so user can return
  const goToCart = () => {
    navigate('/cart', { state: { returnTo: `/?page=${pageNum}` } });
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">Online Bookstore</h1>
        <Link to="/adminbooks" className="btn btn-outline-secondary">
          Manage Books
        </Link>
      </div>
      {apiError && <div className="alert alert-danger">{apiError}</div>}

      {/* Bootstrap Grid layout */}
      <div className="row">
        {/* Sidebar: Category Filter */}
        <div className="col-md-3 mb-3">
          {/* NEW BOOTSTRAP #1: Card component */}
          <div className="card">
            <div className="card-header fw-bold">Filter by Category</div>
            <ul className="list-group list-group-flush">
              <li
                className={`list-group-item ${selectedCategory === '' ? 'active' : ''}`}
                style={{ cursor: 'pointer' }}
                onClick={() => handleCategoryChange('')}
              >
                All Categories
              </li>
              {categories.map((cat) => (
                <li
                  key={cat}
                  className={`list-group-item ${selectedCategory === cat ? 'active' : ''}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleCategoryChange(cat)}
                >
                  {cat}
                </li>
              ))}
            </ul>
          </div>

          {/* Cart Summary */}
          <div className="card mt-3">
            <div className="card-header fw-bold">Cart Summary</div>
            <div className="card-body">
              <p className="card-text">
                {/* NEW BOOTSTRAP #2: Badge component */}
                Items: <span className="badge bg-primary rounded-pill">{cartQuantity}</span>
              </p>
              <p className="card-text">
                Total: <strong>${cartTotal.toFixed(2)}</strong>
              </p>
              <button className="btn btn-success w-100" onClick={goToCart}>
                View Cart
              </button>
            </div>
          </div>
        </div>

        {/* Main Content: Book List */}
        <div className="col-md-9">
          {/* Controls row */}
          <div className="row mb-3">
            <div className="col-auto">
              <label className="me-2">Results per page:</label>
              <select
                className="form-select d-inline-block w-auto"
                value={pageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={20}>20</option>
              </select>
            </div>
            <div className="col-auto ms-auto">
              <button
                className={`btn ${sortByTitle ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={handleSortToggle}
              >
                Sort by Title {sortByTitle ? '▲' : ''}
              </button>
            </div>
          </div>

          {/* Book table */}
          <table className="table table-striped table-hover">
            <thead className="table-dark">
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Publisher</th>
                <th>ISBN</th>
                <th>Classification</th>
                <th>Category</th>
                <th>Pages</th>
                <th>Price</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book.bookID}>
                  <td>{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.publisher}</td>
                  <td>{book.isbn}</td>
                  <td>{book.classification}</td>
                  <td>{book.category}</td>
                  <td>{book.pageCount}</td>
                  <td>${book.price.toFixed(2)}</td>
                  <td>
                    <button
                      className="btn btn-outline-success btn-sm"
                      onClick={() => addToCart(book)}
                    >
                      Add to Cart
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination info */}
          <p className="text-muted">
            Showing page {pageNum} of {totalPages} ({totalBooks} total books)
          </p>

          {/* Dynamic pagination */}
          <nav>
            <ul className="pagination justify-content-center">
              <li className={`page-item ${pageNum === 1 ? 'disabled' : ''}`}>
                <button
                  className="page-link"
                  onClick={() => setPageNum(pageNum - 1)}
                >
                  Previous
                </button>
              </li>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (num) => (
                  <li
                    key={num}
                    className={`page-item ${num === pageNum ? 'active' : ''}`}
                  >
                    <button
                      className="page-link"
                      onClick={() => setPageNum(num)}
                    >
                      {num}
                    </button>
                  </li>
                )
              )}
              <li
                className={`page-item ${pageNum === totalPages ? 'disabled' : ''}`}
              >
                <button
                  className="page-link"
                  onClick={() => setPageNum(pageNum + 1)}
                >
                  Next
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </div>
  );
}

export default BookList;
