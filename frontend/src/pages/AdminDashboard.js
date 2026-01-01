import { useEffect, useState } from 'react';

const API_URL = 'http://localhost:5000';

export default function AdminDashboard() {
  const [books, setBooks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingBook, setEditingBook] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    author: '',
    price: '',
    category: '',
    description: '',
    rating: '0',
    image: null
  });

  const token = localStorage.getItem('token');

  //FETCH BOOKS
  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const res = await fetch(`${API_URL}/api/books`);
      const data = await res.json();
      setBooks(data);
    } catch (err) {
      console.error('Error fetching books:', err);
    }
  };

  //SUBMIT (ADD / EDIT) 
  const handleSubmit = async (e) => {
    e.preventDefault();

    const fd = new FormData();
    Object.keys(formData).forEach(key => {
      if (formData[key] !== null) {
        fd.append(key, formData[key]);
      }
    });

    try {
      const res = await fetch(
        editingBook
          ? `${API_URL}/api/books/${editingBook.id}`
          : `${API_URL}/api/books`,
        {
          method: editingBook ? 'PUT' : 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: fd
        }
      );

      if (!res.ok) throw new Error();

      alert(editingBook ? 'Book updated successfully' : 'Book added successfully');

      resetForm();
      fetchBooks();
    } catch {
      alert('Error saving book');
    }
  };

  //DELETE
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this book?')) return;

    try {
      const res = await fetch(`${API_URL}/api/books/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!res.ok) throw new Error();

      fetchBooks();
    } catch {
      alert('Error deleting book');
    }
  };

  //EDIT
  const handleEdit = (book) => {
    setEditingBook(book);
    setShowForm(true);
    setFormData({
      title: book.title,
      author: book.author,
      price: book.price,
      category: book.category,
      description: book.description,
      rating: book.rating,
      image: null
    });
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingBook(null);
    setFormData({
      title: '',
      author: '',
      price: '',
      category: '',
      description: '',
      rating: '0',
      image: null
    });
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Admin Dashboard</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            showForm ? resetForm() : setShowForm(true);
          }}
        >
          {showForm ? 'Cancel' : 'Add New Book'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-4">
          <div className="card-body">
            <h4>{editingBook ? 'Edit Book' : 'Add New Book'}</h4>

            <form onSubmit={handleSubmit}>
              <div className="row">

                <div className="col-md-6 mb-3">
                  <label className="form-label">Title</label>
                  <input
                    className="form-control"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label className="form-label">Author</label>
                  <input
                    className="form-control"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    required
                  />
                </div>

                <div className="col-md-4 mb-3">
                  <label className="form-label">Price</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                  />
                </div>

                <div className="col-md-4 mb-3">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                  >
                    <option value="">Select...</option>
                    <option>Classic</option>
                    <option>Science Fiction</option>
                    <option>Romance</option>
                    <option>Fantasy</option>
                  </select>
                </div>

                <div className="col-md-4 mb-3">
                  <label className="form-label">Rating</label>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    className="form-control"
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                  />
                </div>

                <div className="col-12 mb-3">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                  />
                </div>

                <div className="col-12 mb-3">
                  <label className="form-label">Image</label>
                  <input
                    type="file"
                    className="form-control"
                    accept="image/*"
                    onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })}
                  />
                </div>

              </div>

              <button className="btn btn-success">
                {editingBook ? 'Update Book' : 'Add Book'}
              </button>
            </form>
          </div>
        </div>
      )}
      
      <div className="card">
        <div className="card-body">
          <h4>All Books</h4>

          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Price</th>
                  <th>Category</th>
                  <th>Rating</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {books.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center">
                      No books found
                    </td>
                  </tr>
                ) : (
                  books.map(book => (
                    <tr key={book.id}>
                      <td>{book.id}</td>
                      <td>{book.title}</td>
                      <td>{book.author}</td>
                      <td>${book.price}</td>
                      <td>{book.category}</td>
                      <td>{book.rating}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-warning me-2"
                          onClick={() => handleEdit(book)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(book.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>

            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
