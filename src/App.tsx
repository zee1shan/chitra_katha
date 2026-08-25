import { useState, useEffect, useRef } from 'react'
import './App.css'

const ebooks = [
  { title: 'Space Adventures', emoji: '🚀', color: 'var(--gradient-hero)', description: 'Blast off through galaxies!' },
  { title: 'Dino Discovery', emoji: '🦕', color: 'var(--gradient-forest)', description: 'Roar with prehistoric friends!' },
  { title: 'Ocean Secrets', emoji: '🐙', color: 'var(--gradient-ocean)', description: 'Dive into the deep blue!' },
  { title: 'Magic Numbers', emoji: '✨', color: 'var(--gradient-sunset)', description: 'Math is pure magic!' },
]

const audiobooks = [
  { title: 'Pirate Quest', emoji: '🏴‍☠️', color: 'var(--gradient-warm)', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { title: 'Enchanted Forest', emoji: '🌲', color: 'var(--gradient-forest)', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { title: 'Dreamland Express', emoji: '🚂', color: 'var(--gradient-hero)', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
]

const videos = [
  { title: 'Volcano Lab!', emoji: '🌋', color: 'var(--gradient-warm)', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4' },
  { title: 'Color Mixing', emoji: '🎨', color: 'var(--gradient-sunset)', videoUrl: 'https://www.w3schools.com/html/movie.mp4' },
  { title: 'Build a Robot', emoji: '🤖', color: 'var(--gradient-ocean)', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4' },
]

function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('visible') }),
      { threshold: 0.08, rootMargin: '0px 0px -50px 0px' }
    )
    const el = ref.current
    if (el) el.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach((c) => observer.observe(c))
    return () => observer.disconnect()
  }, [])
  return ref
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [playingVideo, setPlayingVideo] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState<'books' | 'audio' | 'video'>('books')
  const containerRef = useScrollReveal()

  return (
    <div ref={containerRef} className="app">
      {/* Floating shapes background */}
      <div className="bg-shapes">
        <div className="shape shape-1" />
        <div className="shape shape-2" />
        <div className="shape shape-3" />
        <div className="shape shape-4" />
        <div className="shape shape-5" />
      </div>

      {/* Header - pill shaped floating */}
      <header className="header">
        <div className="header-pill">
          <div className="logo">
            <span className="logo-blob" />
            <span className="logo-name">ChitraKatha</span>
          </div>
          <nav className={`nav ${menuOpen ? 'nav-open' : ''}`}>
            <a href="#library" onClick={() => setMenuOpen(false)}>Explore</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
            <a href="#register" className="nav-cta" onClick={() => setMenuOpen(false)}>Join Free ✦</a>
          </nav>
          <button className="menu-toggle" aria-label="Menu" onClick={() => setMenuOpen(!menuOpen)}>
            <span className={`hamburger ${menuOpen ? 'open' : ''}`} />
          </button>
        </div>
      </header>

      {/* Hero - split layout with 3D cards */}
      <section className="hero reveal">
        <div className="hero-left">
          <span className="hero-chip">🎓 Trusted by 10,000+ families</span>
          <h1>Where Curious Minds<br /><span className="hero-highlight">Come Alive</span></h1>
          <p>Stories, sounds, and videos that make kids fall in love with learning. Designed for little explorers and busy parents.</p>
          <div className="hero-actions">
            <a href="#register" className="btn-primary">Start Free →</a>
            <a href="#library" className="btn-secondary">
              <span className="btn-play">▶</span> Watch Demo
            </a>
          </div>
          <div className="hero-avatars">
            <div className="avatar-stack">
              <span className="avatar">👧</span>
              <span className="avatar">👦</span>
              <span className="avatar">👩</span>
              <span className="avatar">👨</span>
            </div>
            <span className="avatar-text">Join 10K+ happy learners</span>
          </div>
        </div>
        <div className="hero-right">
          <div className="hero-card-stack">
            <div className="hero-float-card hfc-1">
              <span>🚀</span>
              <p>Space Adventures</p>
            </div>
            <div className="hero-float-card hfc-2">
              <span>🎧</span>
              <p>Audio Stories</p>
            </div>
            <div className="hero-float-card hfc-3">
              <span>🎬</span>
              <p>Video Lessons</p>
            </div>
            <div className="hero-main-card">
              <div className="hmc-top">
                <span className="hmc-emoji">📚</span>
                <span className="hmc-badge">NEW</span>
              </div>
              <h3>500+ Adventures Await</h3>
              <p>Books, audio & video</p>
              <div className="hmc-bar">
                <div className="hmc-progress" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Marquee - scrolling logos/badges */}
      <div className="marquee reveal">
        <div className="marquee-track">
          <span>⭐ Fun Learning</span>
          <span>🎨 Creative</span>
          <span>🧠 Smart</span>
          <span>🌈 Colorful</span>
          <span>🎵 Musical</span>
          <span>🔬 Scientific</span>
          <span>📖 Stories</span>
          <span>🎮 Interactive</span>
          <span>⭐ Fun Learning</span>
          <span>🎨 Creative</span>
          <span>🧠 Smart</span>
          <span>🌈 Colorful</span>
          <span>🎵 Musical</span>
          <span>🔬 Scientific</span>
          <span>📖 Stories</span>
          <span>🎮 Interactive</span>
        </div>
      </div>

      {/* Library - tabbed interface */}
      <section id="library" className="section">
        <div className="section-inner">
          <div className="reveal">
            <span className="section-chip">📚 Content Library</span>
            <h2 className="section-title">Pick Your Adventure</h2>
            <p className="section-sub">Hundreds of stories across every format</p>
          </div>

          <div className="tabs reveal">
            <button className={`tab ${activeTab === 'books' ? 'tab-active' : ''}`} onClick={() => setActiveTab('books')}>
              📖 Books
            </button>
            <button className={`tab ${activeTab === 'audio' ? 'tab-active' : ''}`} onClick={() => setActiveTab('audio')}>
              🎧 Audio
            </button>
            <button className={`tab ${activeTab === 'video' ? 'tab-active' : ''}`} onClick={() => setActiveTab('video')}>
              🎬 Video
            </button>
          </div>

          {activeTab === 'books' && (
            <div className="content-grid reveal">
              {ebooks.map((book, i) => (
                <div key={i} className="content-card">
                  <div className="cc-visual" style={{ background: book.color }}>
                    <span className="cc-emoji">{book.emoji}</span>
                  </div>
                  <div className="cc-body">
                    <h4>{book.title}</h4>
                    <p>{book.description}</p>
                    <span className="cc-tag">E-Book</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'audio' && (
            <div className="content-grid reveal">
              {audiobooks.map((audio, i) => (
                <div key={i} className="content-card">
                  <div className="cc-visual" style={{ background: audio.color }}>
                    <span className="cc-emoji">{audio.emoji}</span>
                  </div>
                  <div className="cc-body">
                    <h4>{audio.title}</h4>
                    <audio controls preload="none" className="cc-audio">
                      <source src={audio.audioUrl} type="audio/mpeg" />
                    </audio>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'video' && (
            <div className="content-grid reveal">
              {videos.map((video, i) => (
                <div key={i} className="content-card">
                  <div className="cc-visual cc-video-visual" style={{ background: video.color }}>
                    {playingVideo === i ? (
                      <video controls autoPlay className="cc-video">
                        <source src={video.videoUrl} type="video/mp4" />
                      </video>
                    ) : (
                      <button className="cc-play" onClick={() => setPlayingVideo(i)}>
                        <span className="cc-emoji">{video.emoji}</span>
                        <span className="cc-play-btn">▶</span>
                      </button>
                    )}
                  </div>
                  <div className="cc-body">
                    <h4>{video.title}</h4>
                    {playingVideo === i && (
                      <button className="cc-close" onClick={() => setPlayingVideo(null)}>Close ✕</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* About - Bento grid */}
      <section id="about" className="section section-dark">
        <div className="section-inner">
          <div className="reveal">
            <span className="section-chip chip-dark">✨ Who We Are</span>
            <h2 className="section-title title-light">Built for Families<br />Who Love to Learn</h2>
          </div>
          <div className="bento reveal">
            <div className="bento-card bento-large">
              <span className="bento-emoji">🌍</span>
              <h3>Our Story</h3>
              <p>ChitraKatha started from a simple idea — learning should feel like an adventure, not a chore. We create content that kids BEG to explore and parents feel great about.</p>
            </div>
            <div className="bento-card bento-stat">
              <span className="bento-num">500+</span>
              <span className="bento-label">E-Books</span>
            </div>
            <div className="bento-card bento-stat">
              <span className="bento-num">200+</span>
              <span className="bento-label">Audio Stories</span>
            </div>
            <div className="bento-card bento-vision">
              <span className="bento-emoji">🔭</span>
              <h3>Vision</h3>
              <p>Every child discovers the joy of learning, anywhere in the world.</p>
            </div>
            <div className="bento-card bento-mission">
              <span className="bento-emoji">🎯</span>
              <h3>Mission</h3>
              <p>Make world-class educational content accessible, fun, and beautifully crafted.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Founder */}
      <section className="section">
        <div className="section-inner">
          <div className="founder-section reveal">
            <div className="founder-img reveal-left">
              <div className="founder-blob">👩‍🏫</div>
              <div className="founder-badge-card">
                <span>15+ years</span> in education
              </div>
            </div>
            <div className="founder-text reveal-right">
              <span className="section-chip">👋 The Founder</span>
              <h2>Meet Jane</h2>
              <p className="founder-role">Founder & Chief Learning Officer</p>
              <p>A teacher at heart who couldn't stop thinking — "What if learning felt like Saturday morning cartoons?" So she built ChitraKatha. Today, 10,000+ families use it daily.</p>
              <div className="founder-quote">
                <p>"Every child is brilliant. They just need the right spark."</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials - horizontal scroll */}
      <section className="section section-dark">
        <div className="section-inner">
          <div className="reveal">
            <span className="section-chip chip-dark">💬 Reviews</span>
            <h2 className="section-title title-light">Loved by Kids & Parents</h2>
          </div>
          <div className="testi-scroll reveal">
            <div className="testi-card testi-kid">
              <div className="testi-top"><span>🧒</span><span className="testi-stars">★★★★★</span></div>
              <p>"I learned all the planets in ONE DAY! The rocket game is SO fun!"</p>
              <footer>Tommy, age 7</footer>
            </div>
            <div className="testi-card testi-parent">
              <div className="testi-top"><span>👩</span><span className="testi-stars">★★★★★</span></div>
              <p>"No more arguing about screen time. This is the only app I feel good about."</p>
              <footer>Sarah K., parent</footer>
            </div>
            <div className="testi-card testi-kid">
              <div className="testi-top"><span>👧</span><span className="testi-stars">★★★★★</span></div>
              <p>"I listen to the pirate stories every single night. ARRR!"</p>
              <footer>Maya, age 9</footer>
            </div>
            <div className="testi-card testi-parent">
              <div className="testi-top"><span>👨</span><span className="testi-stars">★★★★★</span></div>
              <p>"Beautifully designed, genuinely educational. Rare combo."</p>
              <footer>David R., parent</footer>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section reveal">
        <div className="cta-inner">
          <h2>Ready to Spark Some Curiosity?</h2>
          <p>Free trial. No credit card. Just pure learning joy.</p>
          <a href="#register" className="btn-primary btn-large">Get Started Free →</a>
        </div>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <span className="logo-blob" />
            <span className="logo-name">ChitraKatha</span>
          </div>
          <p>© 2026 ChitraKatha. Learning should feel like magic. ✦</p>
        </div>
      </footer>
    </div>
  )
}

export default App
