using Microsoft.AspNetCore.Mvc;
using Bookstore.API.Data;
using Bookstore.API.Models;

namespace Bookstore.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BooksController : ControllerBase
    {
        private readonly BookstoreContext _context;

        public BooksController(BookstoreContext context)
        {
            _context = context;
        }

        // GET: api/Books/5
        [HttpGet("{id}")]
        public IActionResult GetBookById(int id)
        {
            var book = _context.Books.Find(id);

            if (book == null)
            {
                return NotFound();
            }

            return Ok(book);
        }

        // POST: api/Books
        [HttpPost]
        public IActionResult AddBook([FromBody] Book newBook)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            _context.Books.Add(newBook);
            _context.SaveChanges();

            return CreatedAtAction(nameof(GetBookById), new { id = newBook.BookID }, newBook);
        }

        // PUT: api/Books/5
        [HttpPut("{id}")]
        public IActionResult UpdateBook(int id, [FromBody] Book updatedBook)
        {
            if (id != updatedBook.BookID)
            {
                return BadRequest("Book ID in URL must match request body.");
            }

            var existingBook = _context.Books.Find(id);

            if (existingBook == null)
            {
                return NotFound();
            }

            existingBook.Title = updatedBook.Title;
            existingBook.Author = updatedBook.Author;
            existingBook.Publisher = updatedBook.Publisher;
            existingBook.ISBN = updatedBook.ISBN;
            existingBook.Classification = updatedBook.Classification;
            existingBook.Category = updatedBook.Category;
            existingBook.PageCount = updatedBook.PageCount;
            existingBook.Price = updatedBook.Price;
            
            _context.SaveChanges();
            
            return NoContent();
        }

        // DELETE: api/Books/5
        [HttpDelete("{id}")]
        public IActionResult DeleteBook(int id)
        {
            var book = _context.Books.Find(id);

            if (book == null)
            {
                return NotFound();
            }

            _context.Books.Remove(book);
            _context.SaveChanges();

            return NoContent();

        }

        // GET: api/Books?pageSize=5&pageNum=1&sortBy=title&category=Biography
        [HttpGet]
        public IActionResult GetBooks(
            int pageSize = 5,
            int pageNum = 1,
            string sortBy = "",
            string category = "")
        {
            var query = _context.Books.AsQueryable();

            // Filter by category if provided
            if (!string.IsNullOrEmpty(category))
            {
                query = query.Where(b => b.Category == category);
            }

            // Sort by title if requested, otherwise default to BookID
            if (sortBy.Equals("title", StringComparison.OrdinalIgnoreCase))
            {
                query = query.OrderBy(b => b.Title);
            }
            else
            {
                query = query.OrderBy(b => b.BookID);
            }

            var totalBooks = query.Count();
            var totalPages = (int)Math.Ceiling((double)totalBooks / pageSize);

            var books = query
                .Skip((pageNum - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            var result = new
            {
                Books = books,
                TotalBooks = totalBooks,
                TotalPages = totalPages,
                PageSize = pageSize,
                PageNum = pageNum
            };

            return Ok(result);
        }

        // GET: api/Books/categories - returns all unique categories
        [HttpGet("categories")]
        public IActionResult GetCategories()
        {
            var categories = _context.Books
                .Select(b => b.Category)
                .Distinct()
                .OrderBy(c => c)
                .ToList();

            return Ok(categories);
        }
    }
}
