import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { ref, get } from 'firebase/database';
import { Search, Filter, ExternalLink, Code2, Heart } from 'lucide-react';

export default function Home() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');

  // Load placeholder data if no firebase data
  const placeholders = [
    {
      id: '1',
      title: 'AI Image Generator',
      studentName: 'Alex Johnson',
      description: 'A deep learning model that generates art from text prompts.',
      technologies: 'Python, PyTorch, React',
      category: 'AI',
      imageUrl: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=600',
      githubLink: '#',
      demoLink: '#',
      likes: 24
    },
    {
      id: '2',
      title: 'Smart E-Commerce',
      studentName: 'Sarah Davis',
      description: 'Full stack e-commerce platform with recommendation engine.',
      technologies: 'Next.js, Node, MongoDB',
      category: 'Web',
      imageUrl: 'https://images.unsplash.com/photo-1557821552-17105176677c?auto=format&fit=crop&q=80&w=600',
      githubLink: '#',
      demoLink: '#',
      likes: 18
    },
    {
      id: '3',
      title: 'Stock Predictor ML',
      studentName: 'Michael Chen',
      description: 'Time series analysis to predict stock market trends.',
      technologies: 'Python, scikit-learn, Pandas',
      category: 'ML',
      imageUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=600',
      githubLink: '#',
      demoLink: '#',
      likes: 42
    }
  ];

  useEffect(() => {
    async function fetchProjects() {
      try {
        const snapshot = await get(ref(db, 'projects'));
        const docs = [];
        if (snapshot.exists()) {
          snapshot.forEach((child) => {
            docs.push({ id: child.key, ...child.val() });
          });
          // Sort newest first
          docs.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          setProjects(docs);
        } else {
          setProjects(placeholders);
        }
      } catch (error) {
        console.error("Error fetching projects", error);
        setProjects(placeholders); // Fallback to placeholders
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, []);

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.technologies.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = category === 'All' || p.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex-1 bg-slate-900 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">
            Discover Student <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">Innovation</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto">
            Explore cutting-edge AI, ML, and Web projects built by the next generation of tech leaders.
          </p>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-10 justify-between items-center bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50 backdrop-blur-sm">
          <div className="relative w-full md:w-96">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Search technologies or projects..."
              className="block w-full pl-10 pr-3 py-3 border border-slate-700 rounded-xl leading-5 bg-slate-900/50 text-slate-300 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
            <Filter className="h-5 w-5 text-slate-400 hidden md:block" />
            {['All', 'AI', 'ML', 'DL', 'Web'].map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  category === cat 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Project Grid */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((project) => (
              <div key={project.id} className="bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 hover:border-indigo-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1 group flex flex-col">
                <div className="relative h-48 overflow-hidden">
                  <img src={project.imageUrl || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&q=80&w=600'} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-indigo-400 border border-indigo-500/30">
                    {project.category}
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="text-xl font-bold text-white mb-1 group-hover:text-indigo-400 transition-colors">{project.title}</h3>
                  <p className="text-sm text-indigo-300 font-medium mb-3">by {project.studentName}</p>
                  <p className="text-slate-400 text-sm mb-4 line-clamp-2 flex-1">{project.description}</p>
                  
                  <div className="mb-4 flex flex-wrap gap-2">
                    {project.technologies.split(',').slice(0, 3).map((tech, i) => (
                      <span key={i} className="px-2 py-1 bg-slate-700/50 text-slate-300 text-xs rounded-md border border-slate-600">
                        {tech.trim()}
                      </span>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-slate-700 flex justify-between items-center">
                    <div className="flex items-center text-slate-400 text-sm gap-1 hover:text-pink-400 transition-colors cursor-pointer">
                      <Heart className="h-4 w-4" /> {project.likes || 0}
                    </div>
                    <div className="flex gap-3">
                      {project.githubLink && (
                        <a href={project.githubLink} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-white transition-colors">
                          <Code2 className="h-5 w-5" />
                        </a>
                      )}
                      {project.demoLink && (
                        <a href={project.demoLink} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-indigo-400 transition-colors">
                          <ExternalLink className="h-5 w-5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {!loading && filteredProjects.length === 0 && (
          <div className="text-center py-20 text-slate-400">
            <p className="text-xl">No projects found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}
