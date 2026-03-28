import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaHospital, FaUserMd, FaPills, FaFileMedical, FaCalendarCheck, FaRobot, FaExclamationTriangle, FaPhone, FaEnvelope, FaCheckCircle, FaQuoteLeft, FaArrowRight, FaShieldAlt, FaHandHoldingHeart } from 'react-icons/fa';
import './LandingPage.css';
import LandingChatbot from './LandingChatbot';
import LandingChatButton from './LandingChatButton';
import './LandingChatButton.css';

// Import images
import heroBg from '../assets/hero_medical_background_1772390109747.png';
import infoImg from '../assets/doctor_tech_interaction_1772390132303.png';

const LandingPage = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="landing-page">
      {/* Premium Header */}
      <header className={`landing-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="header-content">
          <div className="logo animate-scale">
            <FaHospital className="logo-icon" />
            <span className="logo-text">SmartCare+</span>
          </div>
          <nav className="header-nav animate-scale">
            <a href="#features" className="nav-link">Features</a>
            <a href="#about" className="nav-link">About</a>
            <a href="#stats" className="nav-link">Trust</a>
            <Link to="/login" className="nav-link">Sign In</Link>
            <Link to="/register" className="nav-link btn-secondary-outline">Join Us</Link>
            <Link to="/emergency" className="nav-link emergency-btn">Emergency 24/7</Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section" style={{ backgroundImage: `url(${heroBg})` }}>
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <div className="animate-up">
            <h1 className="hero-title">
              Future of <span style={{ color: '#0dcaf0' }}>Healthcare</span> <br />
              Starting Today.
            </h1>
            <p className="hero-subtitle">
              Secure, intelligent, and human-centric medical management system.
              Connecting patients and doctors through advanced technology and reliable care.
            </p>
            <div className="hero-buttons">
              <Link to="/register" className="btn-primary">
                Book An Appointment <FaArrowRight style={{ marginLeft: '10px' }} />
              </Link>
              <Link to="/emergency" className="btn-danger">
                Emergency Priority
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Counter Section */}
      <section id="stats" className="stats-section">
        <div className="stats-grid animate-up">
          <div className="stat-item">
            <h2>50k+</h2>
            <p>Active Patients</p>
          </div>
          <div className="stat-item">
            <h2>1.2k+</h2>
            <p>Expert Doctors</p>
          </div>
          <div className="stat-item">
            <h2>24/7</h2>
            <p>AI Support</p>
          </div>
          <div className="stat-item">
            <h2>99.9%</h2>
            <p>Satisfaction Rate</p>
          </div>
        </div>
      </section>

      {/* Info/About Section */}
      <section id="about" className="info-section">
        <div className="info-container">
          <div className="info-flex">
            <div className="info-image animate-scale">
              <img src={infoImg} alt="Healthcare Technology" />
              <div className="image-badge">
                <div className="badge-icon"><FaShieldAlt /></div>
                <div className="badge-text">
                  <span>HIPAA Secure</span>
                  <p>Encrypted Medical Data</p>
                </div>
              </div>
            </div>
            <div className="info-content animate-up">
              <span className="section-tag">WHO WE ARE</span>
              <h2>Comprehensive Care <br />for the Digital Age</h2>
              <p>
                SmartCare+ isn't just a platform; it's your personal health ecosystem.
                We harness AI and modern cloud technology to ensure you're always connected
                to top-tier medical help.
              </p>
              <ul className="info-list">
                <li><FaCheckCircle /> Universal Health Records Shared Instantly</li>
                <li><FaCheckCircle /> Automated Prescription & Medication Reminders</li>
                <li><FaCheckCircle /> Real-time Doctor Communication</li>
                <li><FaCheckCircle /> Priority Emergency Routing</li>
              </ul>
              <Link to="/register" className="btn-secondary" style={{ background: '#f8fafc', border: '1px solid #e2e8f0', color: '#1a202c' }}>
                Learn More About Our Tech
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Showcase */}
      <section id="features" className="features-section">
        <div className="container">
          <span className="section-tag">CORE FEATURES</span>
          <h2 className="section-title">Everything You Need To Stay Healthy</h2>
          <div className="features-grid">
            <div className="feature-card animate-up">
              <div className="feature-icon-wrapper"><FaUserMd /></div>
              <h3>Smart Patient Profiles</h3>
              <p>One-click access to your entire medical journey, history, and vital statistics.</p>
            </div>
            <div className="feature-card animate-up" style={{ animationDelay: '0.1s' }}>
              <div className="feature-icon-wrapper"><FaPills /></div>
              <h3>Intelligent Reminders</h3>
              <p>AI-scheduled medication alerts to ensure you never miss an important treatment dose.</p>
            </div>
            <div className="feature-card animate-up" style={{ animationDelay: '0.2s' }}>
              <div className="feature-icon-wrapper"><FaRobot /></div>
              <h3>AI Chatbot Assistant</h3>
              <p>Instant answers to medical queries and healthcare guidance powered by GPT technology.</p>
            </div>
            <div className="feature-card animate-up">
              <div className="feature-icon-wrapper"><FaFileMedical /></div>
              <h3>Encrypted Reports</h3>
              <p>Military-grade security for your medical documents, accessible only by you and your doctor.</p>
            </div>
            <div className="feature-card animate-up" style={{ animationDelay: '0.1s' }}>
              <div className="feature-icon-wrapper"><FaCalendarCheck /></div>
              <h3>Seamless Bookings</h3>
              <p>Automatic sync with top specialists and local practitioners for your checkups.</p>
            </div>
            <div className="feature-card animate-up" style={{ animationDelay: '0.2s' }}>
              <div className="feature-icon-wrapper"><FaExclamationTriangle /></div>
              <h3>High-Priority Support</h3>
              <p>Direct bridge to emergency services and family alerts in critical situations.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials-section">
        <div className="container">
          <span className="section-tag">VOICE OF TRUST</span>
          <h2 className="section-title">Loved by Thousands of Patients</h2>
          <div className="testimonials-grid">
            <div className="testimonial-card animate-scale">
              <FaQuoteLeft className="quote-icon" />
              <p className="testimonial-text">
                "SmartCare+ changed how I view healthcare. The medication reminders are life-saving,
                and the interface is incredibly easy to use."
              </p>
              <div className="testimonial-author">
                <div className="author-info">
                  <h4>Sarah Mitchell</h4>
                  <p>Diabetes Patient</p>
                </div>
              </div>
            </div>
            <div className="testimonial-card animate-scale" style={{ animationDelay: '0.2s' }}>
              <FaQuoteLeft className="quote-icon" />
              <p className="testimonial-text">
                "The AI assistant is remarkably accurate for basic queries. I feel much safer
                knowing I have medical info at my fingertips."
              </p>
              <div className="testimonial-author">
                <div className="author-info">
                  <h4>James Wilson</h4>
                  <p>Tech Professional</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chatbot Section */}
      <section className="landing-chatbot-section">
        <div className="container">
          <div className="chatbot-grid">
            <div className="chatbot-info">
              <span className="section-tag">CONCIERGE SUPPORT</span>
              <h2>Ask SmartCare+ anything</h2>
              <p>Doctors continuously feed answers into our knowledge base. Ask a question and receive curated guidance instantly.</p>
              <ul className="info-list">
                <li><FaCheckCircle /> Curated by verified doctors</li>
                <li><FaCheckCircle /> Logs popular questions for admin insights</li>
                <li><FaCheckCircle /> Available 24/7 on the public landing page</li>
              </ul>
            </div>
            <LandingChatbot />
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="cta-section">
        <div className="cta-content animate-up">
          <h2>Ready to transform your health?</h2>
          <Link to="/register" className="btn-primary" style={{ padding: '1.5rem 4rem', fontSize: '1.3rem' }}>
            Get Started For Free
          </Link>
          <p style={{ marginTop: '2rem', opacity: 0.8 }}>No credit card required | Instant Activation</p>
        </div>
      </section>

      {/* Ultra Modern Footer */}
      <footer className="landing-footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-section">
              <div className="logo" style={{ marginBottom: '1.5rem', color: 'white' }}>
                <FaHospital className="logo-icon" />
                <span className="logo-text">SmartCare+</span>
              </div>
              <p>The global leader in intelligent healthcare management and patient-centered technology.</p>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <FaHandHoldingHeart style={{ fontSize: '2rem', color: '#198754' }} />
                <FaShieldAlt style={{ fontSize: '2rem', color: '#0dcaf0' }} />
              </div>
            </div>
            <div className="footer-section">
              <h3>Quick Links</h3>
              <p>Home</p>
              <p>Services</p>
              <p>Contact</p>
              <p>Privacy Policy</p>
            </div>
            <div className="footer-section">
              <h3>Global Office</h3>
              <p><FaEnvelope /> support@smartcare.com</p>
              <p><FaPhone /> +1 (800) SMART-CARE</p>
            </div>
            <div className="footer-section">
              <h3>Emergency Priority</h3>
              <span className="emergency-number">911</span>
              <p>Available in 150+ countries via localized emergency bridging.</p>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2024 SmartCare+ Intelligent Healthcare Systems. All rights reserved.</p>
          </div>
        </div>
      </footer>
      <LandingChatButton />
    </div>
  );
};

export default LandingPage;
