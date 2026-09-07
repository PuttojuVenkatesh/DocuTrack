function App() {
  return (
    <>
      <header className="navbar">
        <div className="logo-container">
          <div className="logo-img">
            <img src="/logo.png" alt="Pondicherry University Logo" />
          </div>
          <h1>PONDICHERRY UNIVERSITY</h1>
        </div>
        <nav>
          <ul>
            <li><a href="/" className="active">Home</a></li>
            <li><a href="#about">About</a></li>
            <li><a href="/login.html">Login</a></li>
            <li><a href="/register.html" className="btn-register">Register</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-content">
          <h2>File Tracking System</h2>
          <p>Empowering Students to Seamlessly Track Their Applications</p>
          <a href="/login.html" className="btn">Login Now</a>
        </div>
      </section>

      <section id="about" className="about">
        <h2>About File Tracking System</h2>
        <p>
          The File Tracking System of Pondicherry University enables students to apply, manage, and track their official documents and applications seamlessly.
          Stay updated with real-time tracking and access your previous submissions anytime.
        </p>
      </section>

      <footer>
        <div className="footer-content">
          <p>© 2025 Pondicherry University. All rights reserved.</p>
          <p>Kalapet, Puducherry - 605014 | Ph: +91-413-2655179</p>
        </div>
      </footer>
    </>
  );
}

export default App;
