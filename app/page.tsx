'use client'

import React from 'react'
import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { FiBookOpen, FiTarget, FiAward, FiChevronDown, FiChevronUp, FiClock, FiStar, FiTrendingUp, FiX, FiSave, FiRefreshCw, FiExternalLink, FiMenu, FiCode, FiBookmark, FiCheckCircle, FiBriefcase, FiLayers, FiBarChart2, FiCalendar, FiArrowRight, FiCompass, FiZap } from 'react-icons/fi'

// ============================================================
// Types
// ============================================================

interface ProfileSummary {
  education_level: string
  skills: string[]
  interests: string[]
  preferred_industry: string
  summary_text: string
}

interface CareerPath {
  path_name: string
  match_percentage: number
  explanation: string
  required_skills: string[]
  avg_salary_range: string
  demand_level: string
}

interface SkillGap {
  skill_name: string
  current_level: number
  required_level: number
  difficulty: string
  priority: string
}

interface RoadmapItem {
  week: string
  milestone: string
  course_name: string
  platform: string
  course_url: string
  is_free: boolean
  difficulty: string
}

interface SuggestedProject {
  title: string
  description: string
  relevant_skills: string[]
  complexity: string
}

interface Certification {
  cert_name: string
  provider: string
  estimated_time: string
  cost: string
  relevance: string
}

interface FinalAdvice {
  placement_tips: string[]
  motivation_message: string
  next_immediate_step: string
}

interface CareerAdvisoryReport {
  profile_summary: ProfileSummary
  career_paths: CareerPath[]
  skill_gap_analysis: SkillGap[]
  learning_roadmap: RoadmapItem[]
  suggested_projects: SuggestedProject[]
  certifications: Certification[]
  final_advice: FinalAdvice
}

interface HistoryItem {
  id: string
  date: string
  educationLevel: string
  topCareerPath: string
  reportData: CareerAdvisoryReport
}

// ============================================================
// Constants
// ============================================================

const AGENT_ID = '69995ef0a63b170a3b81704f'
const STORAGE_KEY = 'pathfinder_reports'

const EDUCATION_OPTIONS = [
  'BTech 1st Year', 'BTech 2nd Year', 'BTech 3rd Year', 'BTech 4th Year',
  'BSc', 'BCA', 'MCA', 'MSc', 'MBA', 'Other'
]

const SKILL_SUGGESTIONS = [
  'Python', 'JavaScript', 'React', 'Node.js', 'Java', 'C++', 'SQL', 'MongoDB',
  'AWS', 'Docker', 'Git', 'HTML/CSS', 'TypeScript', 'Angular', 'Vue.js',
  'Django', 'Flask', 'Spring Boot', 'Machine Learning', 'Data Science',
  'TensorFlow', 'PyTorch'
]

const INTEREST_SUGGESTIONS = [
  'AI/ML', 'Web Development', 'Mobile Development', 'Cloud Computing',
  'Cybersecurity', 'Data Science', 'DevOps', 'Blockchain', 'IoT',
  'Game Development', 'AR/VR', 'Robotics', 'FinTech', 'HealthTech', 'EdTech'
]

const INDUSTRY_OPTIONS = [
  'IT/Software', 'Finance/FinTech', 'Healthcare', 'E-Commerce', 'Gaming',
  'Education', 'Automotive', 'Aerospace', 'Consulting', 'Startup',
  'Government', 'Open to all'
]

const GLASS_CARD = 'backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md'

// ============================================================
// Sample Data
// ============================================================

const SAMPLE_REPORT: CareerAdvisoryReport = {
  profile_summary: {
    education_level: 'BTech 3rd Year',
    skills: ['Python', 'JavaScript', 'React', 'SQL', 'Git'],
    interests: ['AI/ML', 'Web Development', 'Data Science'],
    preferred_industry: 'IT/Software',
    summary_text: 'A motivated BTech 3rd year student with a strong foundation in Python and JavaScript, actively exploring AI/ML and web development. The student demonstrates a balanced skill set across both frontend and backend technologies, positioning them well for roles in full-stack development or data-driven engineering.'
  },
  career_paths: [
    {
      path_name: 'Full-Stack Developer',
      match_percentage: 92,
      explanation: 'Your strong foundation in JavaScript, React, and SQL combined with Python backend capabilities make you an excellent fit for full-stack roles. The demand for developers who can work across the entire stack continues to grow rapidly.',
      required_skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Docker', 'REST APIs'],
      avg_salary_range: '$70,000 - $130,000',
      demand_level: 'High'
    },
    {
      path_name: 'Machine Learning Engineer',
      match_percentage: 85,
      explanation: 'Your Python skills and interest in AI/ML provide a strong starting point. With additional focus on mathematics, statistics, and ML frameworks, you can transition into this high-growth field.',
      required_skills: ['Python', 'TensorFlow', 'PyTorch', 'Statistics', 'Linear Algebra', 'MLOps'],
      avg_salary_range: '$90,000 - $160,000',
      demand_level: 'High'
    },
    {
      path_name: 'Data Engineer',
      match_percentage: 78,
      explanation: 'Your SQL knowledge and Python proficiency are core skills for data engineering. This role bridges your interest in data science with strong engineering fundamentals.',
      required_skills: ['Python', 'SQL', 'Apache Spark', 'Airflow', 'AWS/GCP', 'Data Modeling'],
      avg_salary_range: '$80,000 - $145,000',
      demand_level: 'Medium'
    }
  ],
  skill_gap_analysis: [
    { skill_name: 'TypeScript', current_level: 2, required_level: 4, difficulty: 'Intermediate', priority: 'High' },
    { skill_name: 'Docker', current_level: 1, required_level: 3, difficulty: 'Intermediate', priority: 'High' },
    { skill_name: 'System Design', current_level: 1, required_level: 4, difficulty: 'Advanced', priority: 'Medium' },
    { skill_name: 'TensorFlow', current_level: 1, required_level: 3, difficulty: 'Advanced', priority: 'Medium' },
    { skill_name: 'Cloud Services (AWS)', current_level: 1, required_level: 3, difficulty: 'Intermediate', priority: 'High' }
  ],
  learning_roadmap: [
    { week: 'Week 1-2', milestone: 'TypeScript Fundamentals', course_name: 'Understanding TypeScript', platform: 'Udemy', course_url: 'https://www.udemy.com/course/understanding-typescript/', is_free: false, difficulty: 'Beginner' },
    { week: 'Week 3-4', milestone: 'Docker & Containerization', course_name: 'Docker for Developers', platform: 'Coursera', course_url: 'https://www.coursera.org/learn/docker', is_free: true, difficulty: 'Intermediate' },
    { week: 'Week 5-8', milestone: 'Cloud Computing Basics', course_name: 'AWS Cloud Practitioner', platform: 'AWS Training', course_url: 'https://aws.amazon.com/training/', is_free: true, difficulty: 'Beginner' },
    { week: 'Week 9-12', milestone: 'Machine Learning Foundations', course_name: 'ML Specialization', platform: 'Coursera', course_url: 'https://www.coursera.org/specializations/machine-learning', is_free: false, difficulty: 'Intermediate' },
    { week: 'Week 13-16', milestone: 'System Design Principles', course_name: 'Grokking System Design', platform: 'Educative', course_url: 'https://www.educative.io/courses/grokking-the-system-design-interview', is_free: false, difficulty: 'Advanced' }
  ],
  suggested_projects: [
    { title: 'Personal Portfolio with Blog', description: 'Build a full-stack portfolio website with a blog using React, TypeScript, and a Node.js backend. Include authentication, markdown rendering, and deploy on AWS.', relevant_skills: ['React', 'TypeScript', 'Node.js', 'AWS'], complexity: 'Intermediate' },
    { title: 'ML-Powered Sentiment Analyzer', description: 'Create a web app that analyzes sentiment of user-provided text or tweets using a trained ML model. Include data visualization of results.', relevant_skills: ['Python', 'TensorFlow', 'React', 'REST APIs'], complexity: 'Advanced' },
    { title: 'Task Management Microservice', description: 'Design and implement a task management system using microservices architecture with Docker containers and a CI/CD pipeline.', relevant_skills: ['Docker', 'Node.js', 'PostgreSQL', 'System Design'], complexity: 'Advanced' }
  ],
  certifications: [
    { cert_name: 'AWS Certified Cloud Practitioner', provider: 'Amazon Web Services', estimated_time: '2-3 months', cost: '$100', relevance: 'Essential for cloud-based roles and demonstrates foundational AWS knowledge' },
    { cert_name: 'Meta Front-End Developer Certificate', provider: 'Meta (Coursera)', estimated_time: '3-4 months', cost: '$49/month', relevance: 'Validates React and front-end development skills with industry recognition' },
    { cert_name: 'TensorFlow Developer Certificate', provider: 'Google', estimated_time: '3-6 months', cost: '$100', relevance: 'Demonstrates ML expertise and is highly valued for AI/ML engineering roles' }
  ],
  final_advice: {
    placement_tips: [
      'Build at least 3 strong portfolio projects that demonstrate different skill sets',
      'Contribute to open-source projects on GitHub to build credibility',
      'Practice data structures and algorithms daily on LeetCode or HackerRank',
      'Network actively on LinkedIn and attend tech meetups or hackathons',
      'Prepare for behavioral interviews using the STAR method'
    ],
    motivation_message: 'You are already on a great trajectory with a solid foundation in programming and a clear interest in cutting-edge technologies. The tech industry rewards curiosity and persistence -- keep building, keep learning, and remember that every expert was once a beginner. Your diverse skill set is your superpower.',
    next_immediate_step: 'Start with the TypeScript course this week. Convert one of your existing React projects to TypeScript to gain hands-on experience immediately. This single step will make you significantly more competitive for full-stack and frontend roles.'
  }
}

// ============================================================
// ErrorBoundary
// ============================================================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[hsl(160,35%,96%)]">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2 text-[hsl(160,35%,8%)]">Something went wrong</h2>
            <p className="text-[hsl(160,25%,40%)] mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-[hsl(160,85%,35%)] text-white rounded-[0.875rem] text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// Markdown Renderer
// ============================================================

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">{part}</strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ============================================================
// Tag Input Component
// ============================================================

function TagInput({ tags, setTags, suggestions, placeholder }: {
  tags: string[]
  setTags: (tags: string[]) => void
  suggestions: string[]
  placeholder: string
}) {
  const [inputValue, setInputValue] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const filtered = useMemo(() => {
    if (!inputValue.trim()) return suggestions.filter(s => !tags.includes(s)).slice(0, 8)
    return suggestions.filter(s =>
      s.toLowerCase().includes(inputValue.toLowerCase()) && !tags.includes(s)
    ).slice(0, 8)
  }, [inputValue, suggestions, tags])

  const addTag = useCallback((tag: string) => {
    const trimmed = tag.trim()
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed])
    }
    setInputValue('')
    setShowSuggestions(false)
    inputRef.current?.focus()
  }, [tags, setTags])

  const removeTag = useCallback((tag: string) => {
    setTags(tags.filter(t => t !== tag))
  }, [tags, setTags])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (inputValue.trim()) {
        addTag(inputValue)
      }
    } else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
      removeTag(tags[tags.length - 1])
    }
  }, [inputValue, tags, addTag, removeTag])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div ref={containerRef} className="relative">
      <div className="flex flex-wrap gap-1.5 p-2.5 min-h-[42px] bg-white/60 border border-[hsl(160,28%,88%)] rounded-[0.875rem] focus-within:ring-2 focus-within:ring-[hsl(160,85%,35%)]/30 focus-within:border-[hsl(160,85%,35%)] transition-all">
        {tags.map(tag => (
          <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[hsl(160,85%,35%)]/10 text-[hsl(160,85%,35%)] text-xs font-medium rounded-full border border-[hsl(160,85%,35%)]/20">
            {tag}
            <button onClick={() => removeTag(tag)} className="hover:text-[hsl(0,84%,60%)] transition-colors" type="button">
              <FiX className="w-3 h-3" />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={e => { setInputValue(e.target.value); setShowSuggestions(true) }}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={handleKeyDown}
          placeholder={tags.length === 0 ? placeholder : 'Add more...'}
          className="flex-1 min-w-[120px] bg-transparent outline-none text-sm text-[hsl(160,35%,8%)] placeholder:text-[hsl(160,25%,40%)]/60"
        />
      </div>
      {showSuggestions && filtered.length > 0 && (
        <div className="absolute z-50 w-full mt-1 py-1 bg-white border border-[hsl(160,28%,88%)] rounded-[0.875rem] shadow-lg max-h-[200px] overflow-y-auto">
          {filtered.map(suggestion => (
            <button
              key={suggestion}
              type="button"
              onClick={() => addTag(suggestion)}
              className="w-full text-left px-3 py-1.5 text-sm text-[hsl(160,35%,8%)] hover:bg-[hsl(160,85%,35%)]/10 transition-colors"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ============================================================
// Accordion Section Component
// ============================================================

function AccordionSection({ icon, title, children, defaultOpen = true }: {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  const contentRef = useRef<HTMLDivElement>(null)

  return (
    <div className={GLASS_CARD + ' overflow-hidden'}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 hover:bg-white/40 transition-colors"
        type="button"
      >
        <div className="flex items-center gap-3">
          <span className="text-[hsl(160,85%,35%)]">{icon}</span>
          <h3 className="text-base font-semibold text-[hsl(160,35%,8%)]">{title}</h3>
        </div>
        {isOpen ? <FiChevronUp className="w-5 h-5 text-[hsl(160,25%,40%)]" /> : <FiChevronDown className="w-5 h-5 text-[hsl(160,25%,40%)]" />}
      </button>
      <div
        ref={contentRef}
        className="transition-all duration-300 ease-in-out overflow-hidden"
        style={{
          maxHeight: isOpen ? '5000px' : '0px',
          opacity: isOpen ? 1 : 0,
        }}
      >
        <div className="px-4 pb-4">
          {children}
        </div>
      </div>
    </div>
  )
}

// ============================================================
// Skill Level Bar Component
// ============================================================

function SkillLevelBar({ level, maxLevel = 5, color = 'bg-[hsl(160,85%,35%)]' }: {
  level: number
  maxLevel?: number
  color?: string
}) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: maxLevel }).map((_, i) => (
        <div
          key={i}
          className={`w-5 h-2.5 rounded-sm transition-colors ${i < level ? color : 'bg-[hsl(160,25%,90%)]'}`}
        />
      ))}
    </div>
  )
}

// ============================================================
// Difficulty Badge
// ============================================================

function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const d = (difficulty ?? '').toLowerCase()
  let cls = 'bg-[hsl(160,85%,35%)]/15 text-[hsl(160,85%,35%)]'
  if (d.includes('intermediate') || d.includes('medium')) cls = 'bg-[hsl(45,95%,50%)]/15 text-[hsl(45,70%,35%)]'
  if (d.includes('advanced') || d.includes('hard')) cls = 'bg-[hsl(0,84%,60%)]/15 text-[hsl(0,84%,45%)]'
  return <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${cls}`}>{difficulty || 'N/A'}</span>
}

// ============================================================
// Priority Badge
// ============================================================

function PriorityBadge({ priority }: { priority: string }) {
  const p = (priority ?? '').toLowerCase()
  let cls = 'bg-[hsl(160,25%,90%)] text-[hsl(160,25%,40%)]'
  if (p.includes('high')) cls = 'bg-[hsl(0,84%,60%)]/15 text-[hsl(0,84%,45%)]'
  if (p.includes('medium')) cls = 'bg-[hsl(45,95%,50%)]/15 text-[hsl(45,70%,35%)]'
  if (p.includes('low')) cls = 'bg-[hsl(160,85%,35%)]/15 text-[hsl(160,85%,35%)]'
  return <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${cls}`}>{priority || 'N/A'}</span>
}

// ============================================================
// Demand Badge
// ============================================================

function DemandBadge({ level }: { level: string }) {
  const l = (level ?? '').toLowerCase()
  let cls = 'bg-[hsl(160,25%,90%)] text-[hsl(160,25%,40%)]'
  if (l.includes('high')) cls = 'bg-[hsl(160,85%,35%)]/15 text-[hsl(160,85%,35%)]'
  if (l.includes('medium')) cls = 'bg-[hsl(45,95%,50%)]/15 text-[hsl(45,70%,35%)]'
  if (l.includes('low')) cls = 'bg-[hsl(0,84%,60%)]/15 text-[hsl(0,84%,45%)]'
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full ${cls}`}>
      <FiTrendingUp className="w-3 h-3" /> {level || 'N/A'}
    </span>
  )
}

// ============================================================
// Skeleton Loader
// ============================================================

function ReportSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-6 h-6 rounded-full bg-[hsl(160,25%,90%)] animate-pulse" />
        <div className="h-5 w-48 bg-[hsl(160,25%,90%)] rounded animate-pulse" />
      </div>
      {[1, 2, 3, 4, 5].map(i => (
        <div key={i} className={GLASS_CARD + ' p-4 space-y-3'}>
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded bg-[hsl(160,25%,90%)] animate-pulse" />
            <div className="h-4 w-36 bg-[hsl(160,25%,90%)] rounded animate-pulse" />
          </div>
          <div className="space-y-2">
            <div className="h-3 w-full bg-[hsl(160,25%,90%)] rounded animate-pulse" />
            <div className="h-3 w-3/4 bg-[hsl(160,25%,90%)] rounded animate-pulse" />
            <div className="h-3 w-1/2 bg-[hsl(160,25%,90%)] rounded animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  )
}

// ============================================================
// Main Page
// ============================================================

export default function Page() {
  // Form state
  const [educationLevel, setEducationLevel] = useState('')
  const [skills, setSkills] = useState<string[]>([])
  const [interests, setInterests] = useState<string[]>([])
  const [preferredIndustry, setPreferredIndustry] = useState('')

  // Report state
  const [report, setReport] = useState<CareerAdvisoryReport | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // UI state
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [saveMessage, setSaveMessage] = useState('')
  const [sampleData, setSampleData] = useState(false)
  const [showEduDropdown, setShowEduDropdown] = useState(false)
  const [showIndDropdown, setShowIndDropdown] = useState(false)

  const reportRef = useRef<HTMLDivElement>(null)
  const eduRef = useRef<HTMLDivElement>(null)
  const indRef = useRef<HTMLDivElement>(null)

  // Load history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) setHistory(parsed)
      }
    } catch {
      // ignore
    }
  }, [])

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (eduRef.current && !eduRef.current.contains(e.target as Node)) setShowEduDropdown(false)
      if (indRef.current && !indRef.current.contains(e.target as Node)) setShowIndDropdown(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // Sample data toggle
  useEffect(() => {
    if (sampleData) {
      setReport(SAMPLE_REPORT)
      setEducationLevel('BTech 3rd Year')
      setSkills(['Python', 'JavaScript', 'React', 'SQL', 'Git'])
      setInterests(['AI/ML', 'Web Development', 'Data Science'])
      setPreferredIndustry('IT/Software')
    } else {
      setReport(null)
      setEducationLevel('')
      setSkills([])
      setInterests([])
      setPreferredIndustry('')
      setError(null)
    }
  }, [sampleData])

  // Get career advice
  const handleSubmit = useCallback(async () => {
    if (!educationLevel || skills.length === 0) return
    setLoading(true)
    setError(null)
    setReport(null)
    setActiveAgentId(AGENT_ID)

    const message = `Please analyze this student profile and provide career guidance:

Education Level: ${educationLevel}
Technical Skills: ${skills.join(', ')}
Interests: ${interests.length > 0 ? interests.join(', ') : 'Not specified'}
Preferred Industry: ${preferredIndustry || 'Open to all'}

Please provide a comprehensive career advisory report.`

    try {
      const result = await callAIAgent(message, AGENT_ID)
      if (result.success) {
        const reportData = result?.response?.result as CareerAdvisoryReport
        if (reportData) {
          setReport(reportData)
          setTimeout(() => {
            reportRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }, 200)
        } else {
          setError('Received an empty response from the advisor. Please try again.')
        }
      } else {
        setError(result?.error ?? 'Failed to get career advice. Please try again.')
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [educationLevel, skills, interests, preferredIndustry])

  // Save report to history
  const saveReport = useCallback(() => {
    if (!report) return
    const paths = Array.isArray(report?.career_paths) ? report.career_paths : []
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      educationLevel: report?.profile_summary?.education_level ?? educationLevel,
      topCareerPath: paths[0]?.path_name ?? 'Career Report',
      reportData: report,
    }
    const updated = [newItem, ...history].slice(0, 20)
    setHistory(updated)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    } catch {
      // ignore
    }
    setSaveMessage('Report saved!')
    setTimeout(() => setSaveMessage(''), 3000)
  }, [report, history, educationLevel])

  // Load from history
  const loadFromHistory = useCallback((item: HistoryItem) => {
    setReport(item.reportData)
    setSidebarOpen(false)
    setSampleData(false)
    setTimeout(() => {
      reportRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 200)
  }, [])

  // Delete from history
  const deleteFromHistory = useCallback((id: string) => {
    const updated = history.filter(h => h.id !== id)
    setHistory(updated)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    } catch {
      // ignore
    }
  }, [history])

  // New analysis
  const handleNewAnalysis = useCallback(() => {
    setReport(null)
    setEducationLevel('')
    setSkills([])
    setInterests([])
    setPreferredIndustry('')
    setError(null)
    setSampleData(false)
    setSidebarOpen(false)
  }, [])

  // Derived values
  const canSubmit = educationLevel.length > 0 && skills.length > 0 && !loading
  const careerPaths = Array.isArray(report?.career_paths) ? report.career_paths : []
  const skillGaps = Array.isArray(report?.skill_gap_analysis) ? report.skill_gap_analysis : []
  const roadmap = Array.isArray(report?.learning_roadmap) ? report.learning_roadmap : []
  const projects = Array.isArray(report?.suggested_projects) ? report.suggested_projects : []
  const certs = Array.isArray(report?.certifications) ? report.certifications : []
  const tips = Array.isArray(report?.final_advice?.placement_tips) ? report.final_advice.placement_tips : []
  const profileSkills = Array.isArray(report?.profile_summary?.skills) ? report.profile_summary.skills : []
  const profileInterests = Array.isArray(report?.profile_summary?.interests) ? report.profile_summary.interests : []

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-[hsl(160,40%,94%)] via-[hsl(180,35%,93%)] to-[hsl(140,40%,94%)]">
        {/* ============ HEADER ============ */}
        <header className="sticky top-0 z-40 backdrop-blur-[16px] bg-white/70 border-b border-white/[0.18] shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-[0.875rem] hover:bg-[hsl(160,85%,35%)]/10 transition-colors"
                type="button"
                aria-label="Toggle sidebar"
              >
                <FiMenu className="w-5 h-5 text-[hsl(160,35%,8%)]" />
              </button>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[hsl(160,85%,35%)] to-[hsl(160,85%,25%)] flex items-center justify-center shadow-md shadow-[hsl(160,85%,35%)]/20">
                  <FiCompass className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-[hsl(160,35%,8%)] leading-tight">PathFinder AI</h1>
                  <p className="text-xs text-[hsl(160,25%,40%)] leading-tight">Career Path Advisor</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* Sample Data Toggle */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-[hsl(160,25%,40%)] hidden sm:inline">Sample Data</span>
                <button
                  type="button"
                  onClick={() => setSampleData(!sampleData)}
                  className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${sampleData ? 'bg-[hsl(160,85%,35%)]' : 'bg-[hsl(160,25%,85%)]'}`}
                  aria-label="Toggle sample data"
                >
                  <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${sampleData ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>
              <button
                onClick={handleNewAnalysis}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-[hsl(160,85%,35%)] rounded-[0.875rem] hover:bg-[hsl(160,85%,30%)] transition-colors shadow-sm"
                type="button"
              >
                <FiRefreshCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">New Analysis</span>
              </button>
            </div>
          </div>
        </header>

        <div className="flex max-w-7xl mx-auto">
          {/* ============ SIDEBAR OVERLAY (mobile) ============ */}
          {sidebarOpen && (
            <div className="fixed inset-0 z-30 bg-black/20 lg:hidden" onClick={() => setSidebarOpen(false)} />
          )}

          {/* ============ SIDEBAR ============ */}
          <aside className={`fixed lg:sticky top-[61px] left-0 z-30 h-[calc(100vh-61px)] w-72 lg:w-64 bg-white/80 backdrop-blur-[16px] border-r border-white/[0.18] transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} overflow-y-auto`}>
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-[hsl(160,35%,8%)]">Report History</h2>
                <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 rounded hover:bg-[hsl(160,25%,90%)] transition-colors" type="button">
                  <FiX className="w-4 h-4" />
                </button>
              </div>
              {history.length === 0 ? (
                <div className="text-center py-8">
                  <FiBookOpen className="w-8 h-8 text-[hsl(160,25%,85%)] mx-auto mb-3" />
                  <p className="text-xs text-[hsl(160,25%,40%)] leading-relaxed">No saved reports yet. Generate your first career analysis!</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {history.map(item => (
                    <div key={item.id} className="group relative p-3 rounded-[0.875rem] bg-white/50 border border-[hsl(160,28%,88%)] hover:border-[hsl(160,85%,35%)]/30 hover:bg-white/70 cursor-pointer transition-all" onClick={() => loadFromHistory(item)}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[hsl(160,35%,8%)] truncate">{item.topCareerPath}</p>
                          <p className="text-xs text-[hsl(160,25%,40%)] mt-0.5">{item.educationLevel}</p>
                          <p className="text-xs text-[hsl(160,25%,40%)]/60 mt-0.5">{item.date}</p>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); deleteFromHistory(item.id) }}
                          className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-[hsl(0,84%,60%)]/10 transition-all"
                          type="button"
                          aria-label="Delete report"
                        >
                          <FiX className="w-3.5 h-3.5 text-[hsl(0,84%,60%)]" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>

          {/* ============ MAIN CONTENT ============ */}
          <main className="flex-1 min-w-0 px-4 sm:px-6 py-6 lg:pl-6">
            <div className="max-w-4xl mx-auto space-y-6">

              {/* ============ PROFILE FORM ============ */}
              <div className={GLASS_CARD + ' p-5 sm:p-6'}>
                <div className="flex items-center gap-2.5 mb-5">
                  <div className="w-8 h-8 rounded-full bg-[hsl(160,85%,35%)]/10 flex items-center justify-center">
                    <FiTarget className="w-4 h-4 text-[hsl(160,85%,35%)]" />
                  </div>
                  <h2 className="text-lg font-semibold text-[hsl(160,35%,8%)]">Your Profile</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Education Level */}
                  <div ref={eduRef} className="relative">
                    <label className="block text-sm font-medium text-[hsl(160,35%,8%)] mb-1.5">
                      Education Level <span className="text-[hsl(0,84%,60%)]">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowEduDropdown(!showEduDropdown)}
                      className="w-full flex items-center justify-between px-3 py-2.5 bg-white/60 border border-[hsl(160,28%,88%)] rounded-[0.875rem] text-sm text-left hover:border-[hsl(160,85%,35%)]/50 transition-colors"
                    >
                      <span className={educationLevel ? 'text-[hsl(160,35%,8%)]' : 'text-[hsl(160,25%,40%)]/60'}>
                        {educationLevel || 'Select education level'}
                      </span>
                      <FiChevronDown className="w-4 h-4 text-[hsl(160,25%,40%)]" />
                    </button>
                    {showEduDropdown && (
                      <div className="absolute z-50 w-full mt-1 py-1 bg-white border border-[hsl(160,28%,88%)] rounded-[0.875rem] shadow-lg max-h-[200px] overflow-y-auto">
                        {EDUCATION_OPTIONS.map(opt => (
                          <button key={opt} type="button" onClick={() => { setEducationLevel(opt); setShowEduDropdown(false) }} className="w-full text-left px-3 py-1.5 text-sm text-[hsl(160,35%,8%)] hover:bg-[hsl(160,85%,35%)]/10 transition-colors">
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Preferred Industry */}
                  <div ref={indRef} className="relative">
                    <label className="block text-sm font-medium text-[hsl(160,35%,8%)] mb-1.5">
                      Preferred Industry
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowIndDropdown(!showIndDropdown)}
                      className="w-full flex items-center justify-between px-3 py-2.5 bg-white/60 border border-[hsl(160,28%,88%)] rounded-[0.875rem] text-sm text-left hover:border-[hsl(160,85%,35%)]/50 transition-colors"
                    >
                      <span className={preferredIndustry ? 'text-[hsl(160,35%,8%)]' : 'text-[hsl(160,25%,40%)]/60'}>
                        {preferredIndustry || 'Select industry (optional)'}
                      </span>
                      <FiChevronDown className="w-4 h-4 text-[hsl(160,25%,40%)]" />
                    </button>
                    {showIndDropdown && (
                      <div className="absolute z-50 w-full mt-1 py-1 bg-white border border-[hsl(160,28%,88%)] rounded-[0.875rem] shadow-lg max-h-[200px] overflow-y-auto">
                        {INDUSTRY_OPTIONS.map(opt => (
                          <button key={opt} type="button" onClick={() => { setPreferredIndustry(opt); setShowIndDropdown(false) }} className="w-full text-left px-3 py-1.5 text-sm text-[hsl(160,35%,8%)] hover:bg-[hsl(160,85%,35%)]/10 transition-colors">
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Technical Skills */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-[hsl(160,35%,8%)] mb-1.5">
                      Technical Skills <span className="text-[hsl(0,84%,60%)]">*</span>
                    </label>
                    <TagInput tags={skills} setTags={setSkills} suggestions={SKILL_SUGGESTIONS} placeholder="Type a skill and press Enter" />
                  </div>

                  {/* Interests */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-[hsl(160,35%,8%)] mb-1.5">
                      Interests
                    </label>
                    <TagInput tags={interests} setTags={setInterests} suggestions={INTEREST_SUGGESTIONS} placeholder="Type an interest and press Enter" />
                  </div>
                </div>

                {/* Submit Button */}
                <div className="mt-5 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={!canSubmit}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-[0.875rem] text-sm font-semibold transition-all shadow-md ${canSubmit ? 'bg-[hsl(160,85%,35%)] text-white hover:bg-[hsl(160,85%,30%)] hover:shadow-lg shadow-[hsl(160,85%,35%)]/20' : 'bg-[hsl(160,25%,85%)] text-[hsl(160,25%,60%)] cursor-not-allowed shadow-none'}`}
                  >
                    {loading ? (
                      <>
                        <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <FiZap className="w-4 h-4" />
                        Get Career Advice
                      </>
                    )}
                  </button>
                  {!canSubmit && !loading && (
                    <p className="text-xs text-[hsl(160,25%,40%)]">
                      {!educationLevel ? 'Select your education level' : 'Add at least one skill'}
                    </p>
                  )}
                </div>
              </div>

              {/* ============ ERROR ============ */}
              {error && (
                <div className={GLASS_CARD + ' p-4 border-[hsl(0,84%,60%)]/30 bg-[hsl(0,84%,60%)]/5'}>
                  <p className="text-sm text-[hsl(0,84%,45%)]">{error}</p>
                </div>
              )}

              {/* ============ LOADING ============ */}
              {loading && (
                <div ref={reportRef}>
                  <div className="text-center mb-4">
                    <p className="text-sm font-medium text-[hsl(160,85%,35%)]">Analyzing your profile...</p>
                    <p className="text-xs text-[hsl(160,25%,40%)] mt-1">This may take a moment</p>
                  </div>
                  <ReportSkeleton />
                </div>
              )}

              {/* ============ EMPTY STATE ============ */}
              {!report && !loading && !error && (
                <div className={GLASS_CARD + ' p-10 text-center'}>
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[hsl(160,85%,35%)]/10 flex items-center justify-center">
                    <FiCompass className="w-8 h-8 text-[hsl(160,85%,35%)]/40" />
                  </div>
                  <h3 className="text-base font-semibold text-[hsl(160,35%,8%)] mb-2">Ready to Chart Your Path</h3>
                  <p className="text-sm text-[hsl(160,25%,40%)] max-w-sm mx-auto">Fill in your profile above and click &quot;Get Career Advice&quot; to receive personalized career recommendations powered by AI.</p>
                </div>
              )}

              {/* ============ REPORT OUTPUT ============ */}
              {report && !loading && (
                <div ref={reportRef} className="space-y-4">
                  {/* Section A: Profile Summary */}
                  <AccordionSection icon={<FiBookmark className="w-5 h-5" />} title="Profile Summary">
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[hsl(160,85%,35%)]/10 text-[hsl(160,85%,35%)] text-xs font-medium">
                          <FiBookOpen className="w-3 h-3" />
                          {report?.profile_summary?.education_level ?? 'N/A'}
                        </span>
                        {report?.profile_summary?.preferred_industry && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[hsl(45,95%,50%)]/10 text-[hsl(45,70%,35%)] text-xs font-medium">
                            <FiLayers className="w-3 h-3" />
                            {report.profile_summary.preferred_industry}
                          </span>
                        )}
                      </div>
                      {profileSkills.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-[hsl(160,25%,40%)] mb-1.5">Skills</p>
                          <div className="flex flex-wrap gap-1.5">
                            {profileSkills.map((s, i) => (
                              <span key={i} className="px-2 py-0.5 rounded-full bg-[hsl(160,30%,93%)] text-[hsl(160,35%,12%)] text-xs">{s}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      {profileInterests.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-[hsl(160,25%,40%)] mb-1.5">Interests</p>
                          <div className="flex flex-wrap gap-1.5">
                            {profileInterests.map((s, i) => (
                              <span key={i} className="px-2 py-0.5 rounded-full bg-[hsl(45,95%,50%)]/10 text-[hsl(45,70%,35%)] text-xs">{s}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      {report?.profile_summary?.summary_text && (
                        <div className="mt-2 p-3 rounded-lg bg-[hsl(160,30%,93%)]/50">
                          {renderMarkdown(report.profile_summary.summary_text)}
                        </div>
                      )}
                    </div>
                  </AccordionSection>

                  {/* Section B: Career Paths */}
                  {careerPaths.length > 0 && (
                    <AccordionSection icon={<FiBriefcase className="w-5 h-5" />} title="Recommended Career Paths">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {careerPaths.map((cp, idx) => (
                          <div key={idx} className="p-4 rounded-[0.875rem] bg-white/50 border border-[hsl(160,28%,88%)] hover:border-[hsl(160,85%,35%)]/30 hover:shadow-md transition-all space-y-3">
                            <div className="flex items-start justify-between">
                              <h4 className="text-sm font-bold text-[hsl(160,35%,8%)] leading-snug flex-1">{cp?.path_name ?? 'N/A'}</h4>
                              <span className={`ml-2 flex-shrink-0 px-2.5 py-1 rounded-full text-xs font-bold ${(cp?.match_percentage ?? 0) >= 80 ? 'bg-[hsl(45,95%,50%)]/20 text-[hsl(45,70%,30%)]' : 'bg-[hsl(160,85%,35%)]/15 text-[hsl(160,85%,30%)]'}`}>
                                {cp?.match_percentage ?? 0}%
                              </span>
                            </div>
                            <p className="text-xs text-[hsl(160,25%,40%)] leading-relaxed">{cp?.explanation ?? ''}</p>
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-[hsl(160,35%,8%)] font-medium">{cp?.avg_salary_range ?? 'N/A'}</span>
                              <DemandBadge level={cp?.demand_level ?? ''} />
                            </div>
                            {Array.isArray(cp?.required_skills) && cp.required_skills.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {cp.required_skills.map((sk, si) => (
                                  <span key={si} className="px-1.5 py-0.5 rounded bg-[hsl(160,25%,90%)] text-[hsl(160,25%,40%)] text-[10px]">{sk}</span>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </AccordionSection>
                  )}

                  {/* Section C: Skill Gap Analysis */}
                  {skillGaps.length > 0 && (
                    <AccordionSection icon={<FiBarChart2 className="w-5 h-5" />} title="Skill Gap Analysis">
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-[hsl(160,28%,88%)]">
                              <th className="text-left py-2 px-2 text-xs font-semibold text-[hsl(160,25%,40%)]">Skill</th>
                              <th className="text-left py-2 px-2 text-xs font-semibold text-[hsl(160,25%,40%)]">Current</th>
                              <th className="text-left py-2 px-2 text-xs font-semibold text-[hsl(160,25%,40%)]">Required</th>
                              <th className="text-left py-2 px-2 text-xs font-semibold text-[hsl(160,25%,40%)]">Gap</th>
                              <th className="text-left py-2 px-2 text-xs font-semibold text-[hsl(160,25%,40%)]">Difficulty</th>
                              <th className="text-left py-2 px-2 text-xs font-semibold text-[hsl(160,25%,40%)]">Priority</th>
                            </tr>
                          </thead>
                          <tbody>
                            {skillGaps.map((sg, idx) => {
                              const gap = (sg?.required_level ?? 0) - (sg?.current_level ?? 0)
                              return (
                                <tr key={idx} className="border-b border-[hsl(160,28%,88%)]/50 hover:bg-white/30 transition-colors">
                                  <td className="py-2.5 px-2 font-medium text-[hsl(160,35%,8%)]">{sg?.skill_name ?? 'N/A'}</td>
                                  <td className="py-2.5 px-2">
                                    <SkillLevelBar level={sg?.current_level ?? 0} />
                                  </td>
                                  <td className="py-2.5 px-2">
                                    <SkillLevelBar level={sg?.required_level ?? 0} color="bg-[hsl(45,95%,50%)]" />
                                  </td>
                                  <td className="py-2.5 px-2">
                                    <span className={`text-xs font-bold ${gap > 2 ? 'text-[hsl(0,84%,50%)]' : gap > 1 ? 'text-[hsl(45,80%,40%)]' : 'text-[hsl(160,85%,35%)]'}`}>
                                      +{gap > 0 ? gap : 0}
                                    </span>
                                  </td>
                                  <td className="py-2.5 px-2"><DifficultyBadge difficulty={sg?.difficulty ?? ''} /></td>
                                  <td className="py-2.5 px-2"><PriorityBadge priority={sg?.priority ?? ''} /></td>
                                </tr>
                              )
                            })}
                          </tbody>
                        </table>
                      </div>
                    </AccordionSection>
                  )}

                  {/* Section D: Learning Roadmap */}
                  {roadmap.length > 0 && (
                    <AccordionSection icon={<FiCalendar className="w-5 h-5" />} title="Learning Roadmap">
                      <div className="relative pl-6 space-y-0">
                        {/* Vertical line */}
                        <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-[hsl(160,85%,35%)]/20 rounded-full" />
                        {roadmap.map((item, idx) => (
                          <div key={idx} className="relative pb-5 last:pb-0">
                            {/* Dot */}
                            <div className="absolute -left-6 top-1 w-[10px] h-[10px] rounded-full bg-[hsl(160,85%,35%)] border-2 border-white shadow-sm" />
                            <div className="p-3 rounded-[0.875rem] bg-white/40 border border-[hsl(160,28%,88%)]/50 hover:bg-white/60 transition-colors">
                              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                <span className="px-2 py-0.5 rounded-full bg-[hsl(160,85%,35%)]/10 text-[hsl(160,85%,35%)] text-xs font-semibold">{item?.week ?? ''}</span>
                                <DifficultyBadge difficulty={item?.difficulty ?? ''} />
                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${item?.is_free ? 'bg-[hsl(160,85%,35%)]/15 text-[hsl(160,85%,35%)]' : 'bg-[hsl(45,95%,50%)]/15 text-[hsl(45,70%,35%)]'}`}>
                                  {item?.is_free ? 'Free' : 'Paid'}
                                </span>
                              </div>
                              <p className="text-sm font-semibold text-[hsl(160,35%,8%)] mb-0.5">{item?.milestone ?? 'N/A'}</p>
                              <div className="flex items-center gap-2 flex-wrap">
                                <a
                                  href={item?.course_url ?? '#'}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs text-[hsl(160,85%,35%)] hover:underline font-medium"
                                >
                                  {item?.course_name ?? 'N/A'}
                                  <FiExternalLink className="w-3 h-3" />
                                </a>
                                <span className="text-xs text-[hsl(160,25%,40%)]">on {item?.platform ?? 'N/A'}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </AccordionSection>
                  )}

                  {/* Section E: Suggested Projects */}
                  {projects.length > 0 && (
                    <AccordionSection icon={<FiCode className="w-5 h-5" />} title="Suggested Projects">
                      <div className="space-y-3">
                        {projects.map((proj, idx) => (
                          <div key={idx} className="p-4 rounded-[0.875rem] bg-white/40 border border-[hsl(160,28%,88%)]/50 hover:bg-white/60 transition-colors">
                            <div className="flex items-start gap-3">
                              <span className="flex-shrink-0 w-7 h-7 rounded-full bg-[hsl(160,85%,35%)]/10 flex items-center justify-center text-xs font-bold text-[hsl(160,85%,35%)]">{idx + 1}</span>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                  <h4 className="text-sm font-bold text-[hsl(160,35%,8%)]">{proj?.title ?? 'N/A'}</h4>
                                  <DifficultyBadge difficulty={proj?.complexity ?? ''} />
                                </div>
                                <p className="text-xs text-[hsl(160,25%,40%)] leading-relaxed mb-2">{proj?.description ?? ''}</p>
                                {Array.isArray(proj?.relevant_skills) && proj.relevant_skills.length > 0 && (
                                  <div className="flex flex-wrap gap-1">
                                    {proj.relevant_skills.map((sk, si) => (
                                      <span key={si} className="px-2 py-0.5 rounded-full bg-[hsl(160,30%,93%)] text-[hsl(160,35%,12%)] text-[10px] font-medium">{sk}</span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </AccordionSection>
                  )}

                  {/* Section F: Certifications */}
                  {certs.length > 0 && (
                    <AccordionSection icon={<FiAward className="w-5 h-5" />} title="Recommended Certifications">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {certs.map((cert, idx) => (
                          <div key={idx} className="p-4 rounded-[0.875rem] bg-white/40 border border-[hsl(160,28%,88%)]/50 hover:bg-white/60 transition-all space-y-2">
                            <h4 className="text-sm font-bold text-[hsl(160,35%,8%)]">{cert?.cert_name ?? 'N/A'}</h4>
                            <div className="space-y-1.5 text-xs text-[hsl(160,25%,40%)]">
                              <div className="flex items-center gap-1.5">
                                <FiBookOpen className="w-3 h-3 flex-shrink-0" />
                                <span>{cert?.provider ?? 'N/A'}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <FiClock className="w-3 h-3 flex-shrink-0" />
                                <span>{cert?.estimated_time ?? 'N/A'}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <FiStar className="w-3 h-3 flex-shrink-0" />
                                <span className="font-medium text-[hsl(160,35%,8%)]">{cert?.cost ?? 'N/A'}</span>
                              </div>
                            </div>
                            <p className="text-[11px] text-[hsl(160,25%,40%)] leading-relaxed pt-1 border-t border-[hsl(160,28%,88%)]/50">{cert?.relevance ?? ''}</p>
                          </div>
                        ))}
                      </div>
                    </AccordionSection>
                  )}

                  {/* Section G: Final Career Advice */}
                  {report?.final_advice && (
                    <AccordionSection icon={<FiStar className="w-5 h-5" />} title="Final Career Advice">
                      <div className="space-y-4">
                        {/* Placement Tips */}
                        {tips.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold text-[hsl(160,25%,40%)] uppercase tracking-wider mb-2">Placement Tips</p>
                            <div className="space-y-1.5">
                              {tips.map((tip, idx) => (
                                <div key={idx} className="flex items-start gap-2">
                                  <FiCheckCircle className="w-3.5 h-3.5 text-[hsl(160,85%,35%)] mt-0.5 flex-shrink-0" />
                                  <p className="text-sm text-[hsl(160,35%,8%)]">{tip}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Motivation Message */}
                        {report?.final_advice?.motivation_message && (
                          <div className="p-4 rounded-[0.875rem] bg-gradient-to-br from-[hsl(160,85%,35%)]/5 to-[hsl(45,95%,50%)]/5 border border-[hsl(160,85%,35%)]/15">
                            <div className="flex gap-3">
                              <span className="text-[hsl(160,85%,35%)] mt-0.5 flex-shrink-0">
                                <FiZap className="w-5 h-5" />
                              </span>
                              <div>
                                <p className="text-xs font-semibold text-[hsl(160,85%,35%)] uppercase tracking-wider mb-1">Motivation</p>
                                <p className="text-sm text-[hsl(160,35%,8%)] leading-relaxed italic">{report.final_advice.motivation_message}</p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Next Immediate Step */}
                        {report?.final_advice?.next_immediate_step && (
                          <div className="p-4 rounded-[0.875rem] bg-[hsl(45,95%,50%)]/10 border border-[hsl(45,95%,50%)]/20">
                            <div className="flex items-start gap-3">
                              <div className="w-8 h-8 rounded-full bg-[hsl(45,95%,50%)]/20 flex items-center justify-center flex-shrink-0">
                                <FiArrowRight className="w-4 h-4 text-[hsl(45,70%,30%)]" />
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-[hsl(45,70%,30%)] uppercase tracking-wider mb-1">Next Immediate Step</p>
                                <p className="text-sm text-[hsl(160,35%,8%)] leading-relaxed">{report.final_advice.next_immediate_step}</p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </AccordionSection>
                  )}

                  {/* Save Report Button */}
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={saveReport}
                      className="flex items-center gap-2 px-5 py-2.5 bg-[hsl(160,85%,35%)] text-white rounded-[0.875rem] text-sm font-semibold hover:bg-[hsl(160,85%,30%)] transition-colors shadow-md shadow-[hsl(160,85%,35%)]/20"
                    >
                      <FiSave className="w-4 h-4" />
                      Save Report
                    </button>
                    {saveMessage && (
                      <span className="text-sm font-medium text-[hsl(160,85%,35%)]">{saveMessage}</span>
                    )}
                  </div>
                </div>
              )}

              {/* ============ AGENT INFO ============ */}
              <div className={GLASS_CARD + ' p-4 mt-8'}>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${activeAgentId ? 'bg-[hsl(45,95%,50%)] animate-pulse' : 'bg-[hsl(160,85%,35%)]'}`} />
                    <span className="text-xs font-medium text-[hsl(160,35%,8%)]">Career Advisor Agent</span>
                  </div>
                  <span className="text-[10px] text-[hsl(160,25%,40%)] font-mono">{AGENT_ID}</span>
                  <span className={`ml-auto text-[10px] font-medium px-2 py-0.5 rounded-full ${activeAgentId ? 'bg-[hsl(45,95%,50%)]/15 text-[hsl(45,70%,30%)]' : 'bg-[hsl(160,85%,35%)]/10 text-[hsl(160,85%,35%)]'}`}>
                    {activeAgentId ? 'Processing' : 'Ready'}
                  </span>
                </div>
                <p className="text-[10px] text-[hsl(160,25%,40%)] mt-1.5 leading-relaxed">Powered by Perplexity Sonar Pro -- Provides career path analysis, skill gap assessment, learning roadmaps, and personalized guidance.</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
