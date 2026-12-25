import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  UserPlus, Search, Shield, Calendar, Loader2, 
  Mail, Phone, MapPin, Award, TrendingUp, MoreVertical,
  Filter, Download, Eye, Edit2, Trash2, Clock
} from 'lucide-react';

// Components
import StaffTable from '../../components/staff&roles/StaffTable';

// Modals
import AddMemberModal from '../../components/staff&roles/AddMemberModal';
import RolesModal from '../../components/staff&roles/RolesModal';

const API_URL = "http://localhost:8000/api";

// Staff Card Component - Shows detailed info
const StaffCard = ({ member, onEdit, onDelete, onView }: any) => {
  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      active: 'bg-green-100 text-green-700 border-green-300',
      inactive: 'bg-gray-100 text-gray-700 border-gray-300',
      on_leave: 'bg-yellow-100 text-yellow-700 border-yellow-300',
      suspended: 'bg-red-100 text-red-700 border-red-300',
    };
    return colors[status] || colors.active;
  };

  const getRoleColor = (role: string) => {
    const colors: Record<string, string> = {
      admin: 'bg-purple-100 text-purple-700',
      teacher: 'bg-blue-100 text-blue-700',
      staff: 'bg-slate-100 text-slate-700',
      director: 'bg-indigo-100 text-indigo-700',
      hr: 'bg-pink-100 text-pink-700',
    };
    return colors[role?.toLowerCase()] || colors.staff;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-md transition-all group">
      {/* Header with Status & Actions */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3 flex-1">
          <div className="w-12 h-12 bg-gradient-to-br from-primary to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
            {member.full_name?.charAt(0)?.toUpperCase() || 'S'}
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-900 text-sm leading-tight">{member.full_name}</h3>
            <p className={`text-[11px] font-bold px-2 py-0.5 rounded-full border w-fit mt-1 ${getRoleColor(member.role?.role_name)}`}>
              {member.role?.role_name?.toUpperCase() || 'STAFF'}
            </p>
          </div>
        </div>
        <div className={`text-[10px] font-black px-2.5 py-1 rounded-lg border ${getStatusColor(member.status || 'active')}`}>
          {member.status?.toUpperCase().replace('_', ' ') || 'ACTIVE'}
        </div>
      </div>

      {/* Contact Info */}
      <div className="space-y-2 mb-4 pb-4 border-b border-slate-100">
        {member.email && (
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Mail size={13} className="text-slate-400" />
            <span className="truncate">{member.email}</span>
          </div>
        )}
        {member.phone_number && (
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Phone size={13} className="text-slate-400" />
            <span>{member.phone_number}</span>
          </div>
        )}
        {member.department && (
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <MapPin size={13} className="text-slate-400" />
            <span>{member.department}</span>
          </div>
        )}
      </div>

      {/* Performance Metrics */}
      {member.performance_score && (
        <div className="mb-4 pb-4 border-b border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-700">Performance</span>
            <span className="text-xs font-black text-primary">{member.performance_score}/100</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary to-blue-500 rounded-full"
              style={{ width: `${member.performance_score}%` }}
            />
          </div>
        </div>
      )}

      {/* Details Grid */}
      <div className="grid grid-cols-2 gap-3 mb-4 pb-4 border-b border-slate-100">
        {member.joining_date && (
          <div className="bg-slate-50 rounded-lg p-2">
            <p className="text-[10px] text-slate-500 font-bold mb-0.5">JOINING DATE</p>
            <p className="text-xs font-bold text-slate-900">{member.joining_date ? new Date(member.joining_date).toLocaleDateString() : 'N/A'}</p>
          </div>
        )}
        {member.salary && (
          <div className="bg-slate-50 rounded-lg p-2">
            <p className="text-[10px] text-slate-500 font-bold mb-0.5">SALARY</p>
            <p className="text-xs font-bold text-slate-900">{member.salary ? member.salary.toLocaleString() : 'N/A'}</p>
          </div>
        )}
        {member.classes_taught && (
          <div className="bg-slate-50 rounded-lg p-2">
            <p className="text-[10px] text-slate-500 font-bold mb-0.5">CLASSES</p>
            <p className="text-xs font-bold text-slate-900">{member.classes_taught || 'N/A'}</p>
          </div>
        )}
        {member.attendance_rate && (
          <div className="bg-slate-50 rounded-lg p-2">
            <p className="text-[10px] text-slate-500 font-bold mb-0.5">ATTENDANCE</p>
            <p className="text-xs font-bold text-primary">{member.attendance_rate ? member.attendance_rate + '%' : 'N/A'}</p>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        <button 
          onClick={() => onView(member)}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-bold text-slate-900 transition-all active:scale-95"
        >
          <Eye size={13} /> View
        </button>
        <button 
          onClick={() => onEdit(member)}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-primary/10 hover:bg-primary/20 text-[11px] font-bold text-primary transition-all active:scale-95"
        >
          <Edit2 size={13} /> Edit
        </button>
        <button 
          onClick={() => onDelete(member.id)}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-red-100/50 hover:bg-red-100 text-[11px] font-bold text-red-600 transition-all active:scale-95"
        >
          <Trash2 size={13} /> Remove
        </button>
      </div>
    </div>
  );
};

// Stats Card - Shows overview stats
const StatsCard = ({ icon: Icon, label, value, trend }: any) => (
  <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-start gap-3">
    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
      <Icon className="text-primary" size={20} />
    </div>
    <div className="flex-1">
      <p className="text-xs text-slate-500 font-bold">{label}</p>
      <div className="flex items-baseline gap-2 mt-1">
        <p className="text-2xl font-black text-slate-900">{value}</p>
        {trend && (
          <span className={`text-xs font-bold flex items-center gap-0.5 ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
            <TrendingUp size={12} /> {Math.abs(trend)}%
          </span>
        )}
      </div>
    </div>
  </div>
);

export default function StaffManagement() {
  // States
  const [staffData, setStaffData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards'); // View mode toggle
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [isRolesModalOpen, setIsRolesModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<any>(null);
  const [selectedMember, setSelectedMember] = useState<any>(null); // For detailed view

  // Fetch Data Function
  const fetchStaff = async (pageNumber = 1) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/staff?page=${pageNumber}`);
      setStaffData(res.data);
      setPage(pageNumber);
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Initial Load
  useEffect(() => {
    fetchStaff();
  }, []);

  // Delete Handler
  const handleDelete = async (id: string | number) => {
    if (window.confirm("Are you sure you want to remove this member?")) {
      try {
        await axios.delete(`${API_URL}/staff/${id}`);
        fetchStaff(page);
      } catch (err) {
        alert("Delete failed");
      }
    }
  };

  // Edit Handler
  const handleEdit = (member: any) => {
    setEditingMember(member);
    setIsMemberModalOpen(true);
  };

  // View Handler
  const handleView = (member: any) => {
    setSelectedMember(member);
  };

  // Add New Handler
  const handleAddNew = () => {
    setEditingMember(null);
    setIsMemberModalOpen(true);
  };

  // Filter staff data
  const filteredStaff = staffData?.data?.filter((member: any) => {
    const matchesSearch = member.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || member.role?.role_name?.toLowerCase() === filterRole.toLowerCase();
    const matchesStatus = filterStatus === 'all' || member.status?.toLowerCase() === filterStatus.toLowerCase();
    return matchesSearch && matchesRole && matchesStatus;
  }) || [];

  return (
    <div className="space-y-6 md:space-y-8 pb-10 px-4 md:px-0">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900 leading-tight italic uppercase">
            Staff & Performance
          </h1>
          <p className="text-slate-500 font-medium mt-1 text-sm md:text-base">
            Manage your team, roles, and track real-time performance.
          </p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button className="flex-1 md:flex-none flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold shadow-sm active:scale-95 hover:bg-slate-50 transition-all">
            <Calendar size={18} />
            <span className="hidden sm:inline">Duty Roster</span>
          </button>
          <button
            onClick={handleAddNew}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-black text-slate-900 shadow-lg shadow-primary/20 active:scale-95 hover:opacity-90 transition-all"
          >
            <UserPlus size={18} /> Add Member
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={UserPlus} label="Total Staff" value={staffData?.total || 0} trend={5.2} />
        <StatsCard icon={Clock} label="On Duty" value={staffData?.data?.filter((s: any) => s.status === 'active').length || 0} />
        <StatsCard icon={Award} label="High Performers" value={staffData?.data?.filter((s: any) => (s.performance_score || 0) >= 80).length || 0} />
        <StatsCard icon={TrendingUp} label="Avg Attendance" value="94%" trend={2.1} />
      </div>

      <div className="w-full space-y-6">
          {/* Search & Filters */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 md:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 items-end">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="text"
                  placeholder="Search by name, email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                />
              </div>
              
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              >
                <option value="all">All Roles</option>
                <option value="admin">Admin</option>
                <option value="teacher">Teacher</option>
                <option value="director">Director</option>
                <option value="hr">HR</option>
                <option value="staff">Staff</option>
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="on_leave">On Leave</option>
                <option value="suspended">Suspended</option>
              </select>

              <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-bold transition-all">
                <Download size={16} /> Export
              </button>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode('cards')}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  viewMode === 'cards' 
                    ? 'bg-primary text-slate-900' 
                    : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                Cards View
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  viewMode === 'table' 
                    ? 'bg-primary text-slate-900' 
                    : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                Table View
              </button>
              <button onClick={() => setIsRolesModalOpen(true)} className="ml-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold bg-white shadow-sm hover:bg-slate-50 transition-all">
                <Shield size={16} /> Roles
              </button>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="animate-spin text-primary mb-3" size={40} />
              <p className="text-slate-500 font-medium">Loading staff data...</p>
            </div>
          )}

          {/* Cards View */}
          {!loading && viewMode === 'cards' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredStaff.map((member: any) => (
                <StaffCard
                  key={member.id}
                  member={member}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onView={handleView}
                />
              ))}
            </div>
          )}

          {/* Table View */}
          {!loading && viewMode === 'table' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <StaffTable 
                staff={filteredStaff} 
                onDelete={handleDelete} 
                onEdit={handleEdit} 
              />
            </div>
          )}

          {/* Empty State */}
          {!loading && filteredStaff.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 bg-white rounded-2xl border border-slate-200">
              <UserPlus size={40} className="text-slate-300 mb-3" />
              <p className="text-slate-600 font-medium">No staff members found</p>
              <p className="text-slate-400 text-sm mt-1">Try adjusting your filters or add a new member</p>
            </div>
          )}

          {/* Pagination */}
          {!loading && staffData?.last_page > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-center gap-2 bg-white rounded-2xl border border-slate-200">
              <button 
                disabled={page === 1}
                onClick={() => fetchStaff(page - 1)}
                className="px-4 py-1.5 rounded-lg border text-xs font-black uppercase disabled:opacity-30 hover:bg-slate-50"
              >
                Prev
              </button>
              <div className="px-4 py-1.5 bg-slate-100 rounded-lg text-[10px] font-black uppercase">
                Page {page} of {staffData.last_page}
              </div>
              <button 
                disabled={page === staffData.last_page}
                onClick={() => fetchStaff(page + 1)}
                className="px-4 py-1.5 rounded-lg border text-xs font-black uppercase disabled:opacity-30 hover:bg-slate-50"
              >
                Next
              </button>
            </div>
          )}
        </div>

      {/* Modals Section */}
      {isMemberModalOpen && (
        <AddMemberModal 
          key={editingMember?.id || 'new'}
          initialData={editingMember}
          onClose={() => setIsMemberModalOpen(false)} 
          onRefresh={() => fetchStaff(page)} 
        />
      )}

      {isRolesModalOpen && (
        <RolesModal onClose={() => setIsRolesModalOpen(false)} />
      )}

      {/* Detailed View Modal */}
      {selectedMember && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-primary to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                  {selectedMember.name?.charAt(0)?.toUpperCase()}
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900">{selectedMember.name}</h2>
                  <p className="text-slate-600 text-sm mt-1">{selectedMember.role?.toUpperCase()}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedMember(null)}
                className="text-slate-400 hover:text-slate-900 transition-all"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6 pb-6 border-b border-slate-200">
              <div>
                <p className="text-xs text-slate-500 font-bold mb-1">EMAIL</p>
                <p className="text-sm font-bold text-slate-900">{selectedMember.email}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-bold mb-1">PHONE</p>
                <p className="text-sm font-bold text-slate-900">{selectedMember.phone}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-bold mb-1">DEPARTMENT</p>
                <p className="text-sm font-bold text-slate-900">{selectedMember.department}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-bold mb-1">JOINING DATE</p>
                <p className="text-sm font-bold text-slate-900">{selectedMember.joining_date ? new Date(selectedMember.joining_date).toLocaleDateString() : 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-bold mb-1">PERFORMANCE SCORE</p>
                <p className="text-sm font-bold text-primary">{selectedMember.performance_score ? selectedMember.performance_score + '/100' : 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-bold mb-1">ATTENDANCE</p>
                <p className="text-sm font-bold text-slate-900">{selectedMember.attendance_rate ? selectedMember.attendance_rate + '%' : 'N/A'}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => {
                  handleEdit(selectedMember);
                  setSelectedMember(null);
                }}
                className="flex-1 px-4 py-2.5 rounded-xl bg-primary text-slate-900 font-bold transition-all active:scale-95"
              >
                Edit Member
              </button>
              <button 
                onClick={() => setSelectedMember(null)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-white font-bold hover:bg-slate-50 transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
