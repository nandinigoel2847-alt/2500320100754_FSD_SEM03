const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory book store with initial sample records
let nextId = 5;
let books = [
  {
    id: 1,
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '978-0132350884',
    category: 'Software Engineering',
    year: 2008,
    status: 'Available'
  },
  {
    id: 2,
    title: 'The Pragmatic Programmer',
    author: 'Andrew Hunt & David Thomas',
    isbn: '978-0135957059',
    category: 'Software Engineering',
    year: 2019,
    status: 'Available'
  },
  {
    id: 3,
    title: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen',
    isbn: '978-0262046305',
    category: 'Computer Science',
    year: 2022,
    status: 'Checked Out'
  },
  {
    id: 4,
    title: 'Design Patterns',
    author: 'Erich Gamma et al.',
    isbn: '978-0201633610',
    category: 'Architecture',
    year: 1994,
    status: 'Available'
  }
];

// GET /api/books - Display all books
app.get('/api/books', (req, res) => {
  res.status(200).json(books);
});

// POST /api/books - Add a new book
app.post('/api/books', (req, res) => {
  const { title, author, isbn, category, year, status } = req.body;

  if (!title || !author) {
    return res.status(400).json({ error: 'Title and author are required.' });
  }

  const newBook = {
    id: nextId++,
    title: String(title).trim(),
    author: String(author).trim(),
    isbn: isbn ? String(isbn).trim() : 'N/A',
    category: category ? String(category).trim() : 'General',
    year: year ? Number(year) : new Date().getFullYear(),
    status: status === 'Checked Out' ? 'Checked Out' : 'Available'
  };

  books.push(newBook);
  res.status(201).json(newBook);
});

// PUT /api/books/:id - Update book details
app.put('/api/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = books.findIndex((b) => b.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Book not found.' });
  }

  const { title, author, isbn, category, year, status } = req.body;
  if (!title || !author) {
    return res.status(400).json({ error: 'Title and author are required.' });
  }

  books[index] = {
    ...books[index],
    title: String(title).trim(),
    author: String(author).trim(),
    isbn: isbn ? String(isbn).trim() : books[index].isbn,
    category: category ? String(category).trim() : books[index].category,
    year: year ? Number(year) : books[index].year,
    status: status === 'Checked Out' ? 'Checked Out' : 'Available'
  };

  res.status(200).json(books[index]);
});

// DELETE /api/books/:id - Delete a book
app.delete('/api/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = books.findIndex((b) => b.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Book not found.' });
  }

  const [deleted] = books.splice(index, 1);
  res.status(200).json({ message: 'Book deleted successfully.', book: deleted });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Library Management System running at http://localhost:${PORT}`);
  });
}

module.exports = app;
