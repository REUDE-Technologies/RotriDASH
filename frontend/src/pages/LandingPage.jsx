import { Link } from 'react-router-dom';
import { Activity, FileText, Settings, Shield, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  const features = [
    {
      name: 'Performance Analysis',
      description: 'Upload ULog and CSV files to deeply interact with drone telemetry via customizable multi-axis Plotly charts.',
      icon: Activity,
    },
    {
      name: 'Dynamic Report Generation',
      description: 'Batch process files into comprehensive PDFs using custom layout templates, right in your browser.',
      icon: FileText,
    },
    {
      name: 'Advanced Tools',
      description: 'Embedded thrust calculators, motor sizing tools, and system diagnostic aids for aerospace engineers.',
      icon: Settings,
    },
    {
      name: 'Secure Portal',
      description: 'Organization-level access control. Accounts are strictly vetted and managed by designated admins.',
      icon: Shield,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-blue-200">
      
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="RotriDASH" className="h-7 w-auto object-contain brightness-0" />
            <span className="font-bold text-lg tracking-tight text-slate-900">RotriDASH</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
              Sign In
            </Link>
            <Link 
              to="/login" 
              className="text-sm font-medium bg-slate-900 text-white px-5 py-2 rounded-md hover:bg-slate-800 transition-colors flex items-center gap-2"
            >
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content (Straight to the point layout) */}
      <main className="flex-1 max-w-5xl mx-auto px-6 py-20 flex flex-col items-center text-center">
        {/* Hero Section */}
        <div className="space-y-8 mb-20">
          <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight text-slate-900">
            Drone Telemetry, <span className="text-blue-600">Perfected.</span>
          </h1>
          <p className="text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto">
            Transform raw ULog and CSV files into actionable insights. A professional suite for aerospace engineers to evaluate motor performance, debug failures, and generate dynamic reports.
          </p>
          <div className="pt-4 flex flex-wrap justify-center gap-4">
            <Link 
              to="/login"
              className="bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-700 transition-all shadow-sm"
            >
              Access Dashboard
            </Link>
            <a 
              href="#features"
              className="bg-white text-slate-700 border border-slate-300 px-8 py-4 rounded-lg font-semibold hover:bg-slate-50 transition-all"
            >
              Learn More
            </a>
          </div>
        </div>

        {/* Features Grid */}
        <div id="features" className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full text-left">
          {features.map((feature, idx) => (
            <div key={idx} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-6 text-blue-600">
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2">{feature.name}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 text-center text-slate-500 text-sm">
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <p>&copy; {new Date().getFullYear()} RotriDASH. All rights reserved.</p>
          <div className="flex gap-4">
            <Link to="#" className="hover:text-slate-900">Privacy</Link>
            <Link to="#" className="hover:text-slate-900">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
