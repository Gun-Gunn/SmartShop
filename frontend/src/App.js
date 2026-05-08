import React, { useState } from 'react';
import './App.css';

function App() {
  const [page, setPage] = useState('home');
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);

  const handleLogin = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    setPage('products');
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    setPage('home');
  };

  return (
    <div className="app">
      <nav className="navbar">
        <h1 className="logo">🛒 SmartShop</h1>
        <div className="nav-links">
          <button onClick={() => setPage('home')}>Home</button>
          <button onClick={() => setPage('products')}>Products</button>
          {!token ? (
            <>
              <button onClick={() => setPage('login')}>Login</button>
              <button onClick={() => setPage('register')}>Register</button>
            </>
          ) : (
            <>
              <span>Hi, {user?.name}!</span>
              <button onClick={handleLogout}>Logout</button>
            </>
          )}
        </div>
      </nav>

      <main className="main">
        {page === 'home' && <HomePage setPage={setPage} />}
        {page === 'login' && <LoginPage onLogin={handleLogin} setPage={setPage} />}
        {page === 'register' && <RegisterPage setPage={setPage} />}
        {page === 'products' && <ProductsPage token={token} />}
      </main>
    </div>
  );
}

function HomePage({ setPage }) {
  return (
    <div className="hero">
      <h2>Welcome to SmartShop 🛍️</h2>
      <p>Your one stop shop for everything!</p>
      <button className="btn-primary" onClick={() => setPage('products')}>
        Browse Products
      </button>
    </div>
  );
}

function LoginPage({ onLogin, setPage }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
      const data = await res.json();
      if (data.token) {
        onLogin(data.user, data.token);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Server se connect nahi ho pa raha!');
    }
  };

  return (
    <div className="form-container">
      <h2>Login</h2>
      {error && <p className="error">{error}</p>}
      <input placeholder="Email" value={form.email}
        onChange={e => setForm({ ...form, email: e.target.value })} />
      <input placeholder="Password" type="password" value={form.password}
        onChange={e => setForm({ ...form, password: e.target.value })} />
      <button className="btn-primary" onClick={handleSubmit}>Login</button>
      <p>Account nahi hai? <span className="link" onClick={() => setPage('register')}>Register karo</span></p>
    </div>
  );
}

function RegisterPage({ setPage }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [message, setMessage] = useState('');

  const handleSubmit = async () => {
    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
      const data = await res.json();
      setMessage(data.message);
      if (res.ok) setTimeout(() => setPage('login'), 1500);
    } catch (err) {
      setMessage('Server se connect nahi ho pa raha!');
    }
  };

  return (
    <div className="form-container">
      <h2>Register</h2>
      {message && <p className="success">{message}</p>}
      <input placeholder="Name" value={form.name}
        onChange={e => setForm({ ...form, name: e.target.value })} />
      <input placeholder="Email" value={form.email}
        onChange={e => setForm({ ...form, email: e.target.value })} />
      <input placeholder="Password" type="password" value={form.password}
        onChange={e => setForm({ ...form, password: e.target.value })} />
      <button className="btn-primary" onClick={handleSubmit}>Register</button>
      <p>Account hai? <span className="link" onClick={() => setPage('login')}>Login karo</span></p>
    </div>
  );
}

function ProductsPage({ token }) {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ name: '', price: '', description: '', stock: '' });
  const [message, setMessage] = useState('');

  React.useEffect(() => {
    fetch(`${process.env.REACT_APP_API_URL}/api/products`)
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => console.log(err));
  }, []);

  const addProduct = async () => {
    try {
      const res = fetch(`${process.env.REACT_APP_API_URL}/api/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ...form, price: Number(form.price), stock: Number(form.stock) })
      });
      const data = await res.json();
      setProducts([...products, data]);
      setForm({ name: '', price: '', description: '', stock: '' });
      setMessage('Product add ho gaya! ✅');
      setTimeout(() => setMessage(''), 2000);
    } catch (err) {
      setMessage('Error aaya!');
    }
  };

  return (
    <div className="products-page">
      <h2>Products 🛍️</h2>

      {token && (
        <div className="add-product">
          <h3>Naya Product Add Karo</h3>
          {message && <p className="success">{message}</p>}
          <input placeholder="Product Name" value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })} />
          <input placeholder="Price" type="number" value={form.price}
            onChange={e => setForm({ ...form, price: e.target.value })} />
          <input placeholder="Description" value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })} />
          <input placeholder="Stock" type="number" value={form.stock}
            onChange={e => setForm({ ...form, stock: e.target.value })} />
          <button className="btn-primary" onClick={addProduct}>Add Product</button>
        </div>
      )}

      <div className="product-grid">
        {products.length === 0 ? (
          <p>Koi product nahi hai abhi. Login karke add karo!</p>
        ) : (
          products.map(p => (
            <div className="product-card" key={p._id}>
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <p className="price">₹{p.price}</p>
              <p className="stock">Stock: {p.stock}</p>
              <button className="btn-primary">Add to Cart 🛒</button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;