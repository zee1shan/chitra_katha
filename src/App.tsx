import React, { useState, useEffect, useRef, useCallback } from 'react'
import './App.css'
import founder from './assets/founder.jpeg'
import act1 from './assets/activitu1.jpeg'
import act2 from './assets/activity2.jpeg'
import act3 from './assets/activity3.jpeg'
import useAuth from './hooks/useAuth'
import { collection, addDoc, getDocs, serverTimestamp } from 'firebase/firestore'
import { db } from './firebase/initiliseFirebase'

// ─── Firestore audio story type ───────────────────────────────────────────────
interface FirestoreAudio {
  id: string
  title: string
  language: string
  imageUrl: string
  mp3soundUrl: string
}

const getStoryLanguage = (value: string): 'Marathi' | 'Hindi' | 'English' | 'Other' => {
  const language = value.trim().toLowerCase()
  if (language === 'hi' || language === 'hindi') return 'Hindi'
  if (language === 'eng' || language === 'en' || language === 'english') return 'English'
  if (language === 'mth' || language === 'mr' || language === 'marathi') return 'Marathi'
  return 'Other'
}

const formatTime = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M8 5v14l11-7z" />
  </svg>
)

const PauseIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
  </svg>
)

// Story audio player: themed custom player for any direct audio URL.
function StoryAudio({ story }: { story: FirestoreAudio }) {
  const label = `Play ${story.title || 'untitled'} ${getStoryLanguage(story.language)} story`
  const src = story.mp3soundUrl.trim()

  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)

  const togglePlay = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      void audio.play().catch(() => {})
    } else {
      audio.pause()
    }
  }, [])

  const seek = (ratio: number) => {
    const audio = audioRef.current
    if (!audio || !Number.isFinite(audio.duration)) return
    audio.currentTime = Math.min(Math.max(ratio, 0), 1) * audio.duration
    setCurrent(audio.currentTime)
  }

  if (!src) {
    return <p className="story-player-empty">🎧 Audio coming soon</p>
  }

  const progress = duration > 0 ? Math.min(current / duration, 1) : 0
  const progressPct = `${progress * 100}%`

  return (
    <div className="story-player">
      <button
        type="button"
        className="story-player-btn"
        onClick={togglePlay}
        aria-label={playing ? `Pause ${story.title || 'story'}` : label}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>

      <div className="story-player-main">
        <div
          className="story-player-track"
          role="slider"
          tabIndex={0}
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration) || 0}
          aria-valuenow={Math.round(current) || 0}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            seek((e.clientX - rect.left) / rect.width)
          }}
          onKeyDown={(e) => {
            if (!duration) return
            if (e.key === 'ArrowRight') seek((current + 5) / duration)
            else if (e.key === 'ArrowLeft') seek((current - 5) / duration)
            else if (e.key === 'Home') seek(0)
            else if (e.key === 'End') seek(1)
            else return
            e.preventDefault()
          }}
        >
          <span className="story-player-fill" style={{ width: progressPct }} />
          <span className="story-player-knob" style={{ left: progressPct }} />
        </div>
        <div className="story-player-times">
          <span>{formatTime(current)}</span>
          <span>{duration ? formatTime(duration) : '--:--'}</span>
        </div>
      </div>

      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false)
          setCurrent(0)
        }}
      />
    </div>
  )
}

// ─── Data ────────────────────────────────────────────────────────────────────

const activities = [
  {
    img: act1,
    title: 'Warli Art Workshop',
    desc: 'Children explore the ancient Warli tribal painting tradition, creating their own stories through simple geometric shapes.',
    tag: 'Art',
    age: '4–10 yrs',
  },
  {
    img: act2,
    title: 'Storytelling Circle',
    desc: 'An immersive session where kids listen, imagine, and retell folk tales from across India in their own creative way.',
    tag: 'Stories',
    age: '5–12 yrs',
  },
  {
    img: act3,
    title: 'Audio Adventure',
    desc: 'Parents and children sit together for a guided audio story session — screen-free, imagination-first.',
    tag: 'Audio',
    age: '3–8 yrs',
  },
]

const langFilters = ['All', 'Marathi', 'Hindi', 'English'] as const
type LangFilter = typeof langFilters[number]
const ENABLE_SIGN_IN = false

const workshops = [
  {
    emoji: '🎨',
    title: 'Folk Art for Little Hands',
    type: 'Upcoming',
    date: 'Oct 12, 2026',
    time: '10:00 AM – 12:00 PM',
    age: '4–10 years',
    seats: '12 seats left',
    benefits: ['Introduction to Warli & Madhubani art', 'Take-home art kit included', 'Certificate of participation'],
    color: 'var(--grad-fire)',
  },
  {
    emoji: '📖',
    title: 'Parent & Child Storytime',
    type: 'Upcoming',
    date: 'Oct 19, 2026',
    time: '11:00 AM – 1:00 PM',
    age: '3–8 years',
    seats: '8 seats left',
    benefits: ['Guided storytelling techniques for parents', 'Bilingual stories (Marathi + English)', 'Strengthen emotional bonding'],
    color: 'var(--grad-deep)',
  },
  {
    emoji: '🎵',
    title: 'Rhythm & Rhymes',
    type: 'Upcoming',
    date: 'Nov 2, 2026',
    time: '10:30 AM – 12:30 PM',
    age: '5–12 years',
    seats: '15 seats left',
    benefits: ['Traditional Indian folk music', 'Clapping, singing, and movement', 'Builds memory and language skills'],
    color: 'var(--grad-forest)',
  },
  {
    emoji: '🏺',
    title: 'Clay & Culture',
    type: 'Past Highlight',
    date: 'Sep 7, 2026',
    time: '10:00 AM – 1:00 PM',
    age: '6–14 years',
    seats: 'Completed',
    benefits: ['Hands-on clay sculpting', 'Stories behind each artifact', '30+ children participated'],
    color: 'var(--grad-warm)',
  },
]

const testimonials = [
  { name: 'Sneha P., Pune', role: 'Parent', emoji: '👩', quote: 'माझ्या मुलाने पहिल्यांदाच इतका वेळ फोन विसरला. Chitrakatham ची कथा ऐकत तो तास तास बसला!', stars: 5 },
  { name: 'Rahul M., Parent', role: 'Parent', emoji: '👨', quote: 'The workshops brought back memories of my own childhood. My daughter now asks me to tell her folk stories every night.', stars: 5 },
  { name: 'Aarav, age 8', role: 'Student', emoji: '🧒', quote: 'I love the Warli art workshop! I made a painting of our family and my teacher put it on the wall!', stars: 5 },
  { name: 'Priya K., Mumbai', role: 'Parent', emoji: '👩', quote: 'Screen-free and genuinely enriching. The audio stories in Marathi made our evening routine something we all look forward to.', stars: 5 },
  { name: 'Meera, age 7', role: 'Student', emoji: '👧', quote: 'The peacock story is my favourite! I drew a peacock after listening to it 🦚', stars: 5 },
]

// ─── Hooks ───────────────────────────────────────────────────────────────────

function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('visible') }),
      { threshold: 0.07, rootMargin: '0px 0px -40px 0px' }
    )
    const el = ref.current
    if (el) el.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach((c) => observer.observe(c))
    return () => observer.disconnect()
  }, [])
  return ref
}

// ─── App ─────────────────────────────────────────────────────────────────────

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [langFilter, setLangFilter] = useState<LangFilter>('All')
  const [carouselIdx, setCarouselIdx] = useState(0)
  const [regOpen, setRegOpen] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // ── Firestore audio stories ──
  const [audioStories, setAudioStories] = useState<FirestoreAudio[]>([])
  const [audioLoading, setAudioLoading] = useState(true)

  const regFormRef = useRef<HTMLFormElement>(null)
  const containerRef = useScrollReveal()
  const { signInWithGoogle, signOutUser, user, loading: authLoading } = useAuth()

  // Fetch audio stories from Firestore
  useEffect(() => {
    const fetchAudio = async () => {
      try {
        const snap = await getDocs(collection(db, 'audiocollection'))
        const docs = snap.docs.map((d) => {
          const data = d.data()
          return {
            id: d.id,
            title: data.title ?? '',
            language: data.language ?? '',
            imageUrl: data.imageUrl ?? '',
            mp3soundUrl: data.mp3soundUrl ?? '',
          }
        }) as FirestoreAudio[]
        setAudioStories(docs)
      } catch (err) {
        console.error('Failed to fetch audio stories:', err)
      } finally {
        setAudioLoading(false)
      }
    }
    fetchAudio()
  }, [])

  // Header shadow on scroll
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  // Auto-advance carousel
  useEffect(() => {
    const t = setInterval(() => setCarouselIdx((i) => (i + 1) % activities.length), 4000)
    return () => clearInterval(t)
  }, [])

  const showToast = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ message: msg, type })
    setTimeout(() => setToast(null), 4000)
  }, [])

  const closeReg = () => setRegOpen(false)
  const closeContact = () => setContactOpen(false)

  // ── Registration submit ──
  const handleRegSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (submitting || !regFormRef.current) return
    setSubmitting(true)
    const fd = new FormData(regFormRef.current)
    try {
      await addDoc(collection(db, 'registrations'), {
        parentName: fd.get('parent_name'),
        childName: fd.get('child_name'),
        childAge: Number(fd.get('child_age')),
        contactNumber: fd.get('contact_number'),
        email: fd.get('email'),
        activity: fd.get('activity'),
        submittedAt: serverTimestamp(),
      })
      closeReg()
      regFormRef.current.reset()
      showToast('🎉 Registration received! We will contact you shortly.')
    } catch {
      showToast('Registration could not be submitted. Please try again.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  // ── Contact submit ──
  const handleContactSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    if (submitting) return
    setSubmitting(true)
    const fd = new FormData(form)
    try {
      await addDoc(collection(db, 'contactMessages'), {
        name: fd.get('name'),
        email: fd.get('email'),
        phone: fd.get('phone'),
        message: fd.get('message'),
        submittedAt: serverTimestamp(),
      })
      closeContact()
      form.reset()
      showToast('✅ Message sent! We will get back to you soon.')
    } catch (error) {
      console.error('Failed to send contact message:', error)
      showToast('Message could not be sent. Please try again.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const filteredStories = langFilter === 'All'
    ? audioStories
    : audioStories.filter((story) => getStoryLanguage(story.language) === langFilter)

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div ref={containerRef} className="app">

      {/* ── Decorative background ── */}
      <div className="bg-deco" aria-hidden="true">
        <div className="deco-blob deco-1" />
        <div className="deco-blob deco-2" />
        <div className="deco-blob deco-3" />
      </div>

      {/* ════════════════════════════════════════════
          HEADER
      ════════════════════════════════════════════ */}
      <header className={`header ${scrolled ? 'header-scrolled' : ''}`} role="banner">
        <div className="header-inner">
          {/* Logo */}
          <a href="#home" className="logo" aria-label="Chitrakatham home">
            <span className="logo-name">CHITRAKATHAM</span>
          </a>

          {/* Desktop nav */}
          <nav className={`nav ${menuOpen ? 'nav-open' : ''}`} aria-label="Main navigation">
            <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
            <a href="#stories" onClick={() => setMenuOpen(false)}>Audio Stories</a>
            <a href="#workshops" onClick={() => setMenuOpen(false)}>Workshops</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
            <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
            {ENABLE_SIGN_IN && (user
              ? (
                <button
                  className="nav-user"
                  type="button"
                  onClick={signOutUser}
                  title="Sign out"
                  aria-label={`Sign out ${user.displayName || 'of your account'}`}
                >
                  {user.photoURL
                    ? <img src={user.photoURL} alt="" referrerPolicy="no-referrer" />
                    : <span className="nav-avatar-fallback" aria-hidden="true">{user.displayName?.charAt(0) || 'U'}</span>
                  }
                  <span>{user.displayName?.split(' ')[0] || 'Account'}</span>
                </button>
              )
              : (
                <button
                  className="google-sign-in"
                  type="button"
                  onClick={signInWithGoogle}
                  disabled={authLoading}
                >
                  <span className="google-g" aria-hidden="true">G</span>
                  <span>{authLoading ? 'Signing in...' : 'Sign in'}</span>
                </button>
              ))}
            <button
              className="btn-fire-sm"
              onClick={() => { setMenuOpen(false); setRegOpen(true) }}
              aria-label="Register now"
            >
              Register Now ✦
            </button>
          </nav>

          <button
            className={`menu-toggle ${menuOpen ? 'open' : ''}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            <span className="bar" />
            <span className="bar" />
            <span className="bar" />
          </button>
        </div>
      </header>

      {/* ════════════════════════════════════════════
          HERO
      ════════════════════════════════════════════ */}
      <section id="home" className="hero reveal" aria-labelledby="hero-heading">
        <div className="hero-inner">
          <div className="hero-left">
            <span className="badge badge-warm">🌼 Stories · Art · Culture</span>
            <h1 id="hero-heading">
              Where Every Child<br />
              <span className="hero-gradient">Finds Their Story</span>
            </h1>
            <p className="hero-sub">
              Chitrakatham nurtures imagination, emotional bonding, and cultural
              connection through stories, art, and audio experiences — designed for
              children and the families who love them.
            </p>
            <div className="hero-actions">
              <button className="btn-fire" onClick={() => setRegOpen(true)}>
                Register Now →
              </button>
              <a href="#workshops" className="btn-outline">
                Explore Sessions
              </a>
              <a
                href="https://wa.me/918999838961?text=Hi%2C%20I%20want%20to%20know%20more%20about%20Chitrakatham"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp"
                aria-label="Chat on WhatsApp"
              >
                <span aria-hidden="true">💬</span> WhatsApp
              </a>
            </div>
            <div className="hero-trust">
              <div className="trust-avatars" aria-label="Family avatars">
                {['👩', '👨', '👧', '🧒', '👶'].map((e, i) => (
                  <span key={i} className="trust-avatar">{e}</span>
                ))}
              </div>
              <p>Trusted by <strong>500+</strong> families in Pune</p>
            </div>
          </div>

          {/* Hero visual – floating cards */}
          <div className="hero-visual" aria-hidden="true">
            <div className="hero-ring" />
            <div className="hero-card-main">
              <span className="hcm-emoji">🪔</span>
              <h3>Stories Come Alive</h3>
              <p>Marathi · Hindi · English</p>
              <div className="hcm-langs">
                <span>मराठी</span><span>हिन्दी</span><span>English</span>
              </div>
            </div>
            <div className="hfcard hfc-a">🎨 Art Workshops</div>
            <div className="hfcard hfc-b">🎧 Audio Stories</div>
            <div className="hfcard hfc-c">� Parenting Sessions</div>
          </div>
        </div>

        {/* Warli-inspired decorative dots row */}
        <div className="hero-dots" aria-hidden="true">
          {Array.from({ length: 14 }).map((_, i) => <span key={i} className="dot" />)}
        </div>
      </section>

      {/* ════════════════════════════════════════════
          MARQUEE
      ════════════════════════════════════════════ */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {['🪔 Folk Tales', '🎨 Warli Art', '🎵 Rhymes', '📖 Marathi Stories',
            '🦚 Indian Culture', '🌿 Screen-Free Fun', '🧒 Kids 3–14', '💛 Parent Bonding',
            '🪔 Folk Tales', '🎨 Warli Art', '🎵 Rhymes', '📖 Marathi Stories',
            '🦚 Indian Culture', '🌿 Screen-Free Fun', '🧒 Kids 3–14', '💛 Parent Bonding',
          ].map((t, i) => <span key={i}>{t}</span>)}
        </div>
      </div>

      {/* ════════════════════════════════════════════
          ACTIVITIES CAROUSEL
      ════════════════════════════════════════════ */}
      <section className="section" aria-labelledby="activities-heading">
        <div className="section-inner">
          <div className="reveal section-header">
            <span className="badge badge-fire">📸 Our Activities</span>
            <h2 id="activities-heading">Moments from Our Sessions</h2>
            <p className="section-sub">A glimpse into the creative world we build together</p>
          </div>

          <div className="carousel reveal" role="region" aria-label="Activity photos carousel">
            {/* Main slide */}
            <div className="carousel-stage">
              {activities.map((act, i) => (
                <div
                  key={i}
                  className={`carousel-slide ${i === carouselIdx ? 'slide-active' : i === (carouselIdx - 1 + activities.length) % activities.length ? 'slide-prev' : 'slide-next'}`}
                  aria-hidden={i !== carouselIdx}
                >
                  <img src={act.img} alt={act.title} className="carousel-img" />
                  <div className="carousel-overlay">
                    <span className="carousel-tag">{act.tag} · {act.age}</span>
                    <h3>{act.title}</h3>
                    <p>{act.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Controls */}
            <button
              className="carousel-btn carousel-prev"
              onClick={() => setCarouselIdx((i) => (i - 1 + activities.length) % activities.length)}
              aria-label="Previous activity"
            >‹</button>
            <button
              className="carousel-btn carousel-next"
              onClick={() => setCarouselIdx((i) => (i + 1) % activities.length)}
              aria-label="Next activity"
            >›</button>

            {/* Dots */}
            <div className="carousel-dots" role="tablist" aria-label="Carousel navigation">
              {activities.map((_, i) => (
                <button
                  key={i}
                  role="tab"
                  aria-selected={i === carouselIdx}
                  aria-label={`Go to slide ${i + 1}`}
                  className={`cdot ${i === carouselIdx ? 'cdot-active' : ''}`}
                  onClick={() => setCarouselIdx(i)}
                />
              ))}
            </div>
          </div>

          {/* Thumbnail strip */}
          <div className="carousel-thumbs reveal">
            {activities.map((act, i) => (
              <button
                key={i}
                className={`thumb ${i === carouselIdx ? 'thumb-active' : ''}`}
                onClick={() => setCarouselIdx(i)}
                aria-label={`View ${act.title}`}
              >
                <img src={act.img} alt={act.title} />
                <span>{act.title}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          AUDIO STORIES
      ════════════════════════════════════════════ */}
      <section id="stories" className="section section-warm" aria-labelledby="stories-heading">
        <div className="section-inner">
          <div className="reveal section-header">
            <span className="badge badge-fire">🎧 Audio Stories</span>
            <h2 id="stories-heading">Stories for Every Little Ear</h2>
            <p className="section-sub">
              Marathi, Hindi &amp; English tales — carefully chosen to spark imagination and cultural pride.
            </p>
          </div>

          {/* Language filter */}
          <div className="filter-row reveal" role="group" aria-label="Filter stories by language">
            {langFilters.map((f) => (
              <button
                key={f}
                className={`filter-btn ${langFilter === f ? 'filter-active' : ''}`}
                onClick={() => setLangFilter(f)}
                aria-pressed={langFilter === f}
              >
                {f === 'Marathi' ? '🟠' : f === 'Hindi' ? '🟢' : f === 'English' ? '🔵' : '✨'} {f}
              </button>
            ))}
          </div>

          {/* Loading / empty state */}
          {audioLoading && (
            <div className="audio-loading reveal">
              <span className="audio-spinner" aria-label="Loading stories" />
              <p>Loading stories…</p>
            </div>
          )}

          {!audioLoading && filteredStories.length === 0 && (
            <div className="audio-empty reveal">
              <span>🎧</span>
              <p>No stories found for this language yet. Check back soon!</p>
            </div>
          )}

          <div className="story-grid reveal">
            {filteredStories.map((s) => (
              <article key={s.id} className="story-card" aria-label={`${getStoryLanguage(s.language)} story: ${s.title}`}>
                {/* Cover image */}
                <div className="story-visual story-visual-img">
                  {s.imageUrl ? (
                    <img src={s.imageUrl} alt={s.language} className="story-cover-img" />
                  ) : (
                    <div className="story-visual-fallback" style={{ background: 'var(--grad-fire)' }}>
                      <span className="story-emoji" aria-hidden="true">🎧</span>
                    </div>
                  )}
                  <span className="story-lang-badge">{getStoryLanguage(s.language)}</span>
                </div>

                {/* Body */}
                <div className="story-body">
                  <h3>{s.title || 'Untitled story'}</h3>

                  {/* Themed story audio player */}
                  <StoryAudio story={s} />
                </div>
              </article>
            ))}
          </div>

          <div className="reveal stories-cta">
            <p>Enjoying the stories? Register to stay updated on new additions!</p>
            <button className="btn-fire" onClick={() => setRegOpen(true)}>Register Your Interest →</button>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          WORKSHOPS
      ════════════════════════════════════════════ */}
      <section id="workshops" className="section" aria-labelledby="workshops-heading">
        <div className="section-inner">
          <div className="reveal section-header">
            <span className="badge badge-forest">🌿 Workshops &amp; Activities</span>
            <h2 id="workshops-heading">Join Us for Something Special</h2>
            <p className="section-sub">
              Hands-on sessions designed to build creativity, culture, and parent–child connection.
            </p>
          </div>

          <div className="workshop-grid">
            {workshops.map((w, i) => (
              <article
                key={i}
                className={`workshop-card reveal ${w.type === 'Past Highlight' ? 'workshop-past' : ''}`}
                aria-label={w.title}
                style={{ '--card-grad': w.color } as React.CSSProperties}
              >
                <div className="wc-top">
                  <div className="wc-icon" style={{ background: w.color }}>{w.emoji}</div>
                  <span className={`wc-badge ${w.type === 'Upcoming' ? 'badge-upcoming' : 'badge-past'}`}>
                    {w.type}
                  </span>
                </div>
                <h3>{w.title}</h3>
                <div className="wc-info">
                  <span>📅 {w.date}</span>
                  <span>⏰ {w.time}</span>
                  <span>👶 Age: {w.age}</span>
                  <span className={w.seats === 'Completed' ? 'seats-full' : 'seats-open'}>
                    {w.seats === 'Completed' ? '✅ Completed' : `🎟 ${w.seats}`}
                  </span>
                </div>
                <ul className="wc-benefits">
                  {w.benefits.map((b, j) => <li key={j}><span aria-hidden="true">✦</span> {b}</li>)}
                </ul>
                {w.type === 'Upcoming' && (
                  <button
                    className="btn-fire wc-cta"
                    onClick={() => setRegOpen(true)}
                    aria-label={`Register for ${w.title}`}
                  >
                    Book Your Spot →
                  </button>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          ABOUT / VISION / MISSION
      ════════════════════════════════════════════ */}
      <section id="about" className="section section-dark" aria-labelledby="about-heading">
        <div className="section-inner">
          <div className="reveal section-header">
            <span className="badge badge-light">✨ Who We Are</span>
            <h2 id="about-heading" className="title-light">Rooted in Stories,<br />Growing with Children</h2>
          </div>

          <div className="about-bento reveal">
            {/* Story card */}
            <div className="ab-card ab-large">
              <span className="ab-icon">🌍</span>
              <h3>Our Story</h3>
              <p>
                Chitrakatham was born from a simple belief — every child deserves to grow up listening to stories
                filled with culture, emotions, imagination, and wonder.
              </p>
              <p style={{ marginTop: '12px', fontSize: '14px', lineHeight: '1.7' }}>
                We bring together folk art, audio storytelling, creative workshops, kids' sessions, and parenting
                sessions to create experiences that are screen-free, meaningful, and deeply rooted in Indian
                traditions. We offer a wide range of engaging sessions for children and parents, with stories at
                the heart of many experiences.
              </p>
            </div>
            {/* Stats */}
            <div className="ab-card ab-stat">
              <span className="ab-num">500+</span>
              <span className="ab-label">Families</span>
            </div>
            <div className="ab-card ab-stat">
              <span className="ab-num">200+</span>
              <span className="ab-label">Workshops Done</span>
            </div>
            {/* Vision */}
            <div className="ab-card ab-wide">
              <span className="ab-icon">🔭</span>
              <h3>Vision</h3>
              <p>
                To create a world where children grow with stories, imagination, and emotional
                connection — away from excessive screen dependency.
              </p>
            </div>
            {/* Mission */}
            <div className="ab-card ab-mission">
              <span className="ab-icon">🎯</span>
              <h3>Mission</h3>
              <ul className="mission-list">
                <li><span>🌸</span> Provide meaningful storytelling experiences for children</li>
                <li><span>💛</span> Strengthen parent–child bonding through stories</li>
                <li><span>🎧</span> Promote screen-free engagement via audio storytelling</li>
                <li><span>🎨</span> Encourage creativity through art, culture &amp; imagination</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          FOUNDER
      ════════════════════════════════════════════ */}
      <section className="section" aria-labelledby="founder-heading">
        <div className="section-inner">
          <div className="founder-section">
            <div className="founder-img reveal-left">
              <div className="founder-blob">
                <img src={founder} alt="Devyani Khare, Co-Founder of Chitrakatham" />
              </div>
              <div className="founder-tag">
                <span>Co-Founder</span>
                <strong>Devyani Khare</strong>
              </div>
            </div>

            <div className="founder-content reveal-right">
              <span className="badge badge-fire">👋 The Founder</span>
              <h2 id="founder-heading">Meet Devyani Khare</h2>
              <p className="founder-role">Co-Founder · Artist · Storyteller</p>
              <p>
                Devyani Khare is a storyteller, educator, and culture enthusiast who believes that every child's
                imagination is a universe waiting to be explored. Based in Pune, she founded Chitrakatham with a
                vision to bridge the gap between screen dependency and meaningful creative engagement.
              </p>
              <p style={{ marginTop: '12px' }}>
                With a deep connection to Indian folk traditions and a passion for child development, Devyani
                designs each session to feel less like a class and more like a journey into a living story.
              </p>
              <div className="founder-location">
                <span>📍</span>
                <span>Kothrud, Pune, Maharashtra</span>
              </div>
              <blockquote className="founder-quote">
                "When a child hears a story told with love, something inside them awakens — a sense of wonder
                that no screen can replace."
              </blockquote>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          TESTIMONIALS
      ════════════════════════════════════════════ */}
      <section className="section section-warm" aria-labelledby="testi-heading">
        <div className="section-inner">
          <div className="reveal section-header">
            <span className="badge badge-fire">💛 Testimonials</span>
            <h2 id="testi-heading">Words from Our Families</h2>
          </div>
          <div className="testi-scroll reveal" role="list">
            {testimonials.map((t, i) => (
              <article key={i} className="testi-card" role="listitem" aria-label={`Testimonial from ${t.name}`}>
                <div className="testi-top">
                  <span className="testi-avatar" aria-hidden="true">{t.emoji}</span>
                  <span className="testi-stars" aria-label={`${t.stars} stars`}>
                    {'★'.repeat(t.stars)}
                  </span>
                </div>
                <p>"{t.quote}"</p>
                <footer>
                  <strong>{t.name}</strong>
                  <span>{t.role}</span>
                </footer>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          CONTACT
      ════════════════════════════════════════════ */}
      <section id="contact" className="section" aria-labelledby="contact-heading">
        <div className="section-inner">
          <div className="reveal section-header">
            <span className="badge badge-fire">📞 Get in Touch</span>
            <h2 id="contact-heading">We'd Love to Hear from You</h2>
            <p className="section-sub">Reach out for sessions, workshops, or just to say hello!</p>
          </div>

          <div className="contact-grid reveal">
            {/* Info cards */}
            <div className="contact-info">
              <a href="tel:+918999838961" className="contact-card" aria-label="Call us">
                <span className="cc-icon">📞</span>
                <div>
                  <strong>Phone</strong>
                  <span>+91 89998 38961</span>
                </div>
              </a>
              <a
                href="https://wa.me/918999838961?text=Hi%2C%20I%20want%20to%20know%20more%20about%20Chitrakatham"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-card contact-whatsapp"
                aria-label="Chat on WhatsApp"
              >
                <span className="cc-icon">💬</span>
                <div>
                  <strong>WhatsApp</strong>
                  <span>Chat with us directly</span>
                </div>
              </a>
              <a href="mailto:hello@chitrakatham.in" className="contact-card" aria-label="Email us">
                <span className="cc-icon">✉️</span>
                <div>
                  <strong>Email</strong>
                  <span>hello@chitrakatham.in</span>
                </div>
              </a>
              <div className="contact-card" aria-label="Our location">
                <span className="cc-icon">📍</span>
                <div>
                  <strong>Location</strong>
                  <span>Kothrud, Pune, Maharashtra</span>
                </div>
              </div>
            </div>

            {/* Contact form */}
            <div className="contact-form-wrap">
              <h3>Send Us a Message</h3>
              <form
                onSubmit={handleContactSubmit}
                className="modal-form"
                aria-label="Contact form"
              >
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="contact-name">Your Name</label>
                    <input id="contact-name" type="text" name="name" required placeholder="e.g. Sneha Patil" />
                  </div>
                  <div className="form-group">
                    <label htmlFor="contact-email">Email</label>
                    <input id="contact-email" type="email" name="email" required placeholder="e.g. sneha@email.com" />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="contact-phone">Phone / WhatsApp</label>
                  <input id="contact-phone" type="tel" name="phone" placeholder="e.g. +91 98765 43210" />
                </div>
                <div className="form-group">
                  <label htmlFor="contact-msg">Message</label>
                  <textarea
                    id="contact-msg"
                    name="message"
                    required
                    rows={4}
                    placeholder="Tell us how we can help…"
                  />
                </div>
                <button type="submit" className="btn-fire modal-submit" disabled={submitting}>
                  {submitting ? 'Sending…' : 'Send Message →'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          CTA BANNER
      ════════════════════════════════════════════ */}
      <section className="cta-banner reveal" aria-labelledby="cta-heading">
        <div className="cta-inner">
          <div className="cta-deco" aria-hidden="true">
            {['🪔', '🎨', '📖', '🦚', '🌸', '🎵'].map((e, i) => (
              <span key={i} className="cta-float-emoji">{e}</span>
            ))}
          </div>
          <h2 id="cta-heading">Ready to Begin the Story?</h2>
          <p>Join 500+ families who are growing with Chitrakatham</p>
          <div className="cta-actions">
            <button className="btn-fire btn-large" onClick={() => setRegOpen(true)}>
              Register Now →
            </button>
            <a
              href="https://wa.me/918999838961?text=Hi%2C%20I%20want%20to%20register%20for%20Chitrakatham"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp btn-large"
            >
              💬 WhatsApp Us
            </a>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          FOOTER
      ════════════════════════════════════════════ */}
      <footer className="site-footer" role="contentinfo">
        <div className="footer-inner">
          <div className="footer-brand">
            <span className="logo-icon" aria-hidden="true">📖</span>
            <span className="logo-name">Chitrakatham</span>
          </div>
          <div className="footer-links">
            <a href="#home">Home</a>
            <a href="#stories">Stories</a>
            <a href="#workshops">Workshops</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
          </div>
          <p className="footer-copy">
            © 2026 Chitrakatham. Built with ❤️ for the curious minds of India.
          </p>
        </div>
      </footer>

      {/* WhatsApp floating button */}
      <a
        href="https://wa.me/918999838961?text=Hi%2C%20I%20want%20to%20know%20more%20about%20Chitrakatham"
        className="whatsapp-fab"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
      >
        💬
      </a>

      {/* ════════════════════════════════════════════
          REGISTRATION MODAL
      ════════════════════════════════════════════ */}
      {regOpen && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reg-title"
          onClick={closeReg}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeReg} aria-label="Close registration form">✕</button>
            <div className="modal-header">
              <span className="modal-icon" aria-hidden="true">🪔</span>
              <div>
                <h2 id="reg-title">Join Chitrakatham</h2>
                <p className="modal-sub">Fill in the details below and we'll reach out to confirm your spot.</p>
              </div>
            </div>
            <form ref={regFormRef} onSubmit={handleRegSubmit} className="modal-form" aria-label="Registration form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="parent_name">Parent's Name *</label>
                  <input id="parent_name" type="text" name="parent_name" required placeholder="e.g. Sneha Patil" />
                </div>
                <div className="form-group">
                  <label htmlFor="child_name">Child's Name *</label>
                  <input id="child_name" type="text" name="child_name" required placeholder="e.g. Aarav" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="child_age">Child's Age *</label>
                  <input id="child_age" type="number" name="child_age" required min={1} max={18} placeholder="e.g. 7" />
                </div>
                <div className="form-group">
                  <label htmlFor="contact_number">Contact Number *</label>
                  <input id="contact_number" type="tel" name="contact_number" required placeholder="+91 98765 43210" />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="reg_email">Email *</label>
                <input id="reg_email" type="email" name="email" required placeholder="e.g. sneha@email.com" />
              </div>
              <div className="form-group">
                <label htmlFor="activity">Activity of Interest</label>
                <select id="activity" name="activity">
                  <option value="">Select an activity…</option>
                  <option value="Folk Art Workshop">🎨 Folk Art Workshop</option>
                  <option value="Parent & Child Storytime">📖 Parent &amp; Child Storytime</option>
                  <option value="Rhythm & Rhymes">🎵 Rhythm &amp; Rhymes</option>
                  <option value="Audio Stories">🎧 Audio Stories</option>
                  <option value="General Enquiry">💬 General Enquiry</option>
                </select>
              </div>
              <button type="submit" className="btn-fire modal-submit" disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit Registration ✦'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════
          CONTACT MODAL (opens from contact card clicks on mobile)
      ════════════════════════════════════════════ */}
      {contactOpen && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
          onClick={closeContact}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeContact} aria-label="Close contact form">✕</button>
            <div className="modal-header">
              <span className="modal-icon" aria-hidden="true">✉️</span>
              <div>
                <h2 id="contact-modal-title">Send a Message</h2>
                <p className="modal-sub">We'll get back to you within 24 hours.</p>
              </div>
            </div>
            <form onSubmit={handleContactSubmit} className="modal-form" aria-label="Contact form">
              <div className="form-group">
                <label htmlFor="cname">Name *</label>
                <input id="cname" type="text" name="name" required placeholder="Your name" />
              </div>
              <div className="form-group">
                <label htmlFor="cemail">Email *</label>
                <input id="cemail" type="email" name="email" required placeholder="Your email" />
              </div>
              <div className="form-group">
                <label htmlFor="cphone">Phone</label>
                <input id="cphone" type="tel" name="phone" placeholder="+91 98765 43210" />
              </div>
              <div className="form-group">
                <label htmlFor="cmsg">Message *</label>
                <textarea id="cmsg" name="message" required rows={3} placeholder="How can we help?" />
              </div>
              <button type="submit" className="btn-fire modal-submit" disabled={submitting}>
                {submitting ? 'Sending…' : 'Send →'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Toast ── */}
      {toast && (
        <div className={`toast toast-${toast.type}`} role={toast.type === 'error' ? 'alert' : 'status'} aria-live="polite">
          <span className="toast-icon" aria-hidden="true">{toast.type === 'error' ? '!' : '✓'}</span>
          {toast.message}
        </div>
      )}

    </div>
  )
}

export default App
