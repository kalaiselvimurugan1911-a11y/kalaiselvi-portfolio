import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { ref, get, remove } from 'firebase/database';
import { Link } from 'react-router-dom';
import { User, Mail, FolderOpen, LogOut, Plus, Trash2, Heart } from 'lucide-react';

export default function Dashboard() {
  const { currentUser, logout } = useAuth();
  const [userProjects, setUserProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUserProjects() {
      if (!currentUser) return;

      try {
        const snapshot = await get(ref(db, 'projects'));
        const docs = [];
        if (snapshot.exists()) {
          snapshot.forEach((childSnapshot) => {
            const data = childSnapshot.val();
            if (data.userId === currentUser.uid) {
              docs.push({ id: childSnapshot.key, ...data });
            }
          });
        }
        
        // Sort manually 
        docs.sort((a, b) => {
          const timeA = a.createdAt || 0;
          const timeB = b.createdAt || 0;
          return timeB - timeA;
        });

        setUserProjects(docs);
      } catch (error) {
        console.error("Error fetching user projects", error);
      } finally {
        setLoading(false);
      }
    }

    fetchUserProjects();
  }, [currentUser]);

  const handleDelete = async (projectId) => {
    if (window.confirm("Are you sure you want to delete this project?")) {
      try {
        await remove(ref(db, `projects/${projectId}`));
        setUserProjects(userProjects.filter(p => p.id !== projectId));
      } catch (error) {
        console.error("Error deleting project", error);
        alert("Failed to delete project");
      }
    }
  };

  return (
    <div className="flex-1 bg-slate-900 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row gap-8">
        
        {/* Sidebar / Profile Info */}
        <div className="w-full md:w-80 space-y-6">
          <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-xl">
            <div className="flex flex-col items-center text-center">
              <div className="h-24 w-24 bg-indigo-500/20 rounded-full flex items-center justify-center border border-indigo-500/30 mb-4 shadow-inner">
                <User className="h-12 w-12 text-indigo-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-1">
                {currentUser?.displayName || 'Student Developer'}
              </h2>
              <div className="flex items-center gap-2 text-slate-400 text-sm mb-6">
                <Mail className="h-4 w-4" /> {currentUser?.email}
              </div>
              
              <div className="w-full border-t border-slate-700 pt-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Total Projects</span>
                  <span className="text-indigo-400 font-bold">{userProjects.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Total Likes</span>
                  <span className="text-pink-400 font-bold">
                    {userProjects.reduce((acc, curr) => acc + (curr.likes || 0), 0)}
                  </span>
                </div>
              </div>

              <div className="w-full border-t border-slate-700 pt-6 mt-6">
                 <button 
                  onClick={logout}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-lg transition-colors text-sm font-medium"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content / Projects List */}
        <div className="flex-1 bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-xl min-h-[600px]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-white flex items-center gap-2">
              <FolderOpen className="text-indigo-400" /> My Projects
            </h3>
            <Link to="/upload" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-all shadow-lg shadow-indigo-500/30 flex items-center gap-2 text-sm">
              <Plus className="h-4 w-4" /> New Project
            </Link>
          </div>

          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-10 text-slate-400">Loading your projects...</div>
            ) : userProjects.length === 0 ? (
              <div className="text-center py-20 bg-slate-900/50 rounded-xl border border-dashed border-slate-700">
                <FolderOpen className="h-12 w-12 text-slate-500 mx-auto mb-3" />
                <p className="text-slate-300 font-medium text-lg">No projects yet</p>
                <p className="text-slate-500 text-sm mt-1 mb-4">Start building your portfolio today.</p>
                <Link to="/upload" className="text-indigo-400 hover:text-indigo-300 font-medium">
                  Upload your first project &rarr;
                </Link>
              </div>
            ) : (
              userProjects.map((project) => (
                <div key={project.id} className="flex items-center justify-between p-4 bg-slate-900/50 rounded-xl border border-slate-700 hover:border-slate-600 transition-colors group">
                  <div className="flex items-center gap-4">
                    <img 
                      src={project.imageUrl || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&q=80&w=150'} 
                      alt={project.title} 
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                    <div>
                      <h4 className="text-white font-bold">{project.title}</h4>
                      <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                        <span className="px-2 py-0.5 bg-slate-800 rounded-md border border-slate-700">{project.category}</span>
                        <span className="flex items-center gap-1"><Heart className="h-3 w-3" /> {project.likes || 0}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                     <button 
                        onClick={() => handleDelete(project.id)}
                        className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                        title="Delete Project"
                      >
                       <Trash2 className="h-5 w-5" />
                     </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
