const API_URL = '/api/books';

const bookForm = document.getElementById('bookForm');
const bookIdInput = document.getElementById('bookId');
const titleInput = document.getElementById('title');
const authorInput = document.getElementById('author');
const isbnInput = document.getElementById('isbn');
const yearInput = document.getElementById('year');
const categoryInput = document.getElementById('category');
const statusInput = document.getElementById('status');

const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const booksTableBody = document.getElementById('booksTableBody');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');

const totalBooksEl = document.getElementById('totalBooks');
const availableBooksEl = document.getElementById('availableBooks');
const checkedOutBooksEl = document.getElementById('checkedOutBooks');
const toastEl = document.getElementById('toast');

let allBooks = [];
let toastTimer = null;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 2800);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = String(text ?? '');
  return div.innerHTML;
}

function updateStats(books) {
  const available = books.filter((b) => b.status === 'Available').length;
  const checkedOut = books.filter((b) => b.status === 'Checked Out').length;
  totalBooksEl.textContent = books.length;
  availableBooksEl.textContent = available;
  checkedOutBooksEl.textContent = checkedOut;
}

function renderBooks() {
  const query = searchInput.value.trim().toLowerCase();
  const status = statusFilter.value;

  const filtered = allBooks.filter((book) => {
    const matchesStatus = status === 'All' || book.status === status;
    const matchesQuery =
      !query ||
      book.title.toLowerCase().includes(query) ||
      book.author.toLowerCase().includes(query) ||
      book.category.toLowerCase().includes(query) ||
      book.isbn.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

  if (filtered.length === 0) {
    booksTableBody.innerHTML = '<tr><td colspan="7" class="empty-state">No matching books found.</td></tr>';
    return;
  }

  booksTableBody.innerHTML = filtered
    .map((book) => {
      const badgeClass = book.status === 'Available' ? 'badge-available' : 'badge-checked';
      return `
        <tr>
          <td>#${book.id}</td>
          <td>
            <span class="book-title">${escapeHtml(book.title)}</span>
            <span class="book-isbn">ISBN: ${escapeHtml(book.isbn)}</span>
          </td>
          <td>${escapeHtml(book.author)}</td>
          <td>${escapeHtml(book.category)}</td>
          <td>${escapeHtml(book.year)}</td>
          <td><span class="badge ${badgeClass}">${escapeHtml(book.status)}</span></td>
          <td>
            <div class="actions-cell">
              <button type="button" class="btn btn-edit" onclick="startEdit(${book.id})">Edit</button>
              <button type="button" class="btn btn-delete" onclick="deleteBook(${book.id})">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

// GET all books
async function fetchBooks() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error('Failed to load books');
    allBooks = await res.json();
    updateStats(allBooks);
    renderBooks();
  } catch (err) {
    booksTableBody.innerHTML = `<tr><td colspan="7" class="empty-state">${escapeHtml(err.message)}</td></tr>`;
  }
}

function resetForm() {
  bookForm.reset();
  bookIdInput.value = '';
  formTitle.textContent = 'Add New Book';
  submitBtn.textContent = 'Add Book (POST)';
  cancelEditBtn.classList.add('hidden');
}

window.startEdit = function startEdit(id) {
  const book = allBooks.find((b) => b.id === id);
  if (!book) return;

  bookIdInput.value = book.id;
  titleInput.value = book.title;
  authorInput.value = book.author;
  isbnInput.value = book.isbn === 'N/A' ? '' : book.isbn;
  yearInput.value = book.year;
  categoryInput.value = book.category;
  statusInput.value = book.status;

  formTitle.textContent = `Edit Book #${book.id}`;
  submitBtn.textContent = 'Update Book (PUT)';
  cancelEditBtn.classList.remove('hidden');
  titleInput.focus();
};

window.deleteBook = async function deleteBook(id) {
  try {
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Delete failed');
    if (Number(bookIdInput.value) === id) resetForm();
    showToast(`Deleted "${data.book.title}"`);
    await fetchBooks();
  } catch (err) {
    showToast(err.message);
  }
};

// POST or PUT on form submit
bookForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const payload = {
    title: titleInput.value.trim(),
    author: authorInput.value.trim(),
    isbn: isbnInput.value.trim(),
    year: yearInput.value ? Number(yearInput.value) : undefined,
    category: categoryInput.value.trim(),
    status: statusInput.value
  };

  const editingId = bookIdInput.value;
  const url = editingId ? `${API_URL}/${editingId}` : API_URL;
  const method = editingId ? 'PUT' : 'POST';

  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');

    showToast(editingId ? `Updated "${data.title}"` : `Added "${data.title}"`);
    resetForm();
    await fetchBooks();
  } catch (err) {
    showToast(err.message);
  }
});

cancelEditBtn.addEventListener('click', resetForm);
searchInput.addEventListener('input', renderBooks);
statusFilter.addEventListener('change', renderBooks);

fetchBooks();
