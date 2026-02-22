import { 
  LayoutDashboard, 
  TrendingUp, 
  Zap, 
  BookOpen, 
  History, 
  Settings, 
  LogOut, 
  FileText,
  CreditCard,
  HelpCircle
} from "lucide-react";

export default function Sidebar() {
  return (
    <div className="w-64 bg-white h-screen border-r border-gray-200 flex flex-col fixed left-0 top-0 z-50">
      {/* Header */}
      <div className="p-6 border-b border-gray-100">
        <h1 className="font-bold text-xl text-gray-900">Trading Assistant</h1>
        <p className="text-xs text-gray-500">Navigate your trading tools</p>
      </div>

      {/* Menu */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        
        {/* Section 1 */}
        <div>
          <h3 className="px-3 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Trading Tools</h3>
          <div className="space-y-1">
            <NavItem icon={<LayoutDashboard size={18} />} label="Dashboard" />
            <NavItem icon={<TrendingUp size={18} />} label="Swing Trading" active />
            <NavItem icon={<Zap size={18} />} label="Scalp Trading" />
          </div>
        </div>

        {/* Section 2 */}
        <div>
          <h3 className="px-3 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Analysis & Learning</h3>
          <div className="space-y-1">
            <NavItem icon={<History size={18} />} label="Trade Reviews" />
            <NavItem icon={<BookOpen size={18} />} label="Learning" />
            <NavItem icon={<FileText size={18} />} label="Journal" />
          </div>
        </div>

        {/* Section 3 */}
        <div>
          <h3 className="px-3 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Account</h3>
          <div className="space-y-1">
            <NavItem icon={<CreditCard size={18} />} label="Plans" />
            <NavItem icon={<Settings size={18} />} label="Settings" />
            <NavItem icon={<HelpCircle size={18} />} label="Support" />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <button className="flex items-center gap-3 w-full px-3 py-2 text-sm font-medium text-gray-600 hover:text-red-600 transition-colors">
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );
}

function NavItem({ icon, label, active = false }: { icon: any, label: string, active?: boolean }) {
  return (
    <button className={`
      w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
      ${active 
        ? "bg-purple-600 text-white shadow-md shadow-purple-200" 
        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"}
    `}>
      {icon}
      <span>{label}</span>
    </button>
  );
}