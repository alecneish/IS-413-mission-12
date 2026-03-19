import { useState, useEffect } from 'react';
import type { Book } from '../types/Book';

function BookList() {
  const [books, setBooks] = useState<Book[]>([]);
  const [pageNum, setPageNum] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBooks, setTotalBooks] = useState(0);
  const [sortByTitle, setSortByTitle] = useState(false);

  useEffect(() => {
    fetchBooks();
  }, [pageNum, pageSize, sortByTitle]);

  const fetchBooks = async () => {
    const sortParam = sortByTitle ? '&sortBy=title' : '';
    const response = await fetch(
      `http://localhost:5000/api/books?pageSize=${pageSize}&pageNum=${pageNum}${sortParam}`
    );
    const data = await response.json();

    setBooks(data.books);
    setTotalPages(data.totalPages);
    setTotalBooks(data.totalBooks);
  };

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

  return (
    <div className="container mt-4">
      <h1 className="text-center mb-4">Online Bookstore</h1>

      {/* Controls row */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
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
        <button
          className={`btn ${sortByTitle ? 'btn-primary' : 'btn-outline-primary'}`}
          onClick={handleSortToggle}
        >
          Sort by Title {sortByTitle ? '▲' : ''}
        </button>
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
            <button className="page-link" onClick={() => setPageNum(pageNum - 1)}>
              Previous
            </button>
          </li>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <li key={num} className={`page-item ${num === pageNum ? 'active' : ''}`}>
              <button className="page-link" onClick={() => setPageNum(num)}>
                {num}
              </button>
            </li>
          ))}
          <li className={`page-item ${pageNum === totalPages ? 'disabled' : ''}`}>
            <button className="page-link" onClick={() => setPageNum(pageNum + 1)}>
              Next
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}

export default BookList;
