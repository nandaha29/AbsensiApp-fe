import { useEffect, useState } from 'react';
import { reportApi, employeeApi } from '../services/api';
import { 
  FileBarChart, 
  Download, 
  Calendar,
  Users,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Filter,
  Building
} from 'lucide-react';
import toast from 'react-hot-toast';

function Reports() {
  const [report, setReport] = useState(null);
  const [departmentReport, setDepartmentReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [employees, setEmployees] = useState([]);
  const [viewMode, setViewMode] = useState('summary'); // summary, detail, department

  const months = [
    { value: 1, label: 'Januari' },
    { value: 2, label: 'Februari' },
    { value: 3, label: 'Maret' },
    { value: 4, label: 'April' },
    { value: 5, label: 'Mei' },
    { value: 6, label: 'Juni' },
    { value: 7, label: 'Juli' },
    { value: 8, label: 'Agustus' },
    { value: 9, label: 'September' },
    { value: 10, label: 'Oktober' },
    { value: 11, label: 'November' },
    { value: 12, label: 'Desember' },
  ];

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);
  const departments = ['IT', 'HR', 'Finance', 'Marketing', 'Operations', 'Sales'];

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    fetchReport();
  }, [selectedMonth, selectedYear, selectedDepartment, selectedEmployee]);

  const fetchEmployees = async () => {
    try {
      const response = await employeeApi.getAll({ isActive: 'true' });
      setEmployees(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchReport = async () => {
    try {
      setLoading(true);
      const params = {
        month: selectedMonth,
        year: selectedYear,
      };
      if (selectedDepartment) params.department = selectedDepartment;
      if (selectedEmployee) params.employeeId = selectedEmployee;

      const [monthlyRes, deptRes] = await Promise.all([
        reportApi.getMonthlyReport(params),
        reportApi.getDepartmentSummary({ month: selectedMonth, year: selectedYear }),
      ]);

      setReport(monthlyRes.data);
      setDepartmentReport(deptRes.data);
    } catch (error) {
      toast.error('Gagal memuat laporan');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status, isWeekend, isHoliday) => {
    if (isWeekend || status === 'weekend') return 'bg-gray-300';
    if (isHoliday || status === 'holiday') return 'bg-gray-400';
    
    const colors = {
      present: 'bg-emerald-500',
      late: 'bg-amber-500',
      absent: 'bg-red-400',
      leave: 'bg-blue-400',
      sick: 'bg-orange-400',
    };
    return colors[status] || 'bg-gray-300';
  };

  const exportToCSV = () => {
    if (!report || !report.employees.length) {
      toast.error('Tidak ada data untuk diekspor');
      return;
    }

    const headers = ['NIP', 'Nama', 'Departemen', 'Jabatan', 'Hari Kerja', 'Hadir', 'Terlambat', 'Tidak Hadir', 'Cuti', 'Sakit', 'Tingkat Kehadiran', 'Total Jam Kerja', 'Lembur (jam)'];
    const rows = report.employees.map(emp => [
      emp.employee.nip,
      emp.employee.name,
      emp.employee.department,
      emp.employee.position,
      emp.summary.totalWorkingDays,
      emp.summary.presentDays,
      emp.summary.lateDays,
      emp.summary.absentDays,
      emp.summary.leaveDays,
      emp.summary.sickDays,
      `${emp.summary.attendanceRate}%`,
      emp.summary.totalWorkHours,
      emp.summary.overtimeHours || 0,
    ]);

    const csvContent = [
      `Laporan Absensi - ${report.summary.monthName}`,
      `Hari Kerja: ${report.summary.totalWorkingDays} hari (Weekend dan Hari Libur tidak dihitung)`,
      '',
      headers.join(','),
      ...rows.map(row => row.join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `laporan_absensi_${selectedMonth}_${selectedYear}.csv`;
    link.click();
    toast.success('Laporan berhasil diunduh');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <p className="text-sm text-gray-500">Welcome Back</p>
          <h1 className="text-2xl font-bold text-gray-800">Laporan <span className="text-orange-500">Absensi Bulanan</span></h1>
        </div>
        <button onClick={exportToCSV} className="btn-primary flex items-center gap-2">
          <Download size={18} />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="text-gray-400" size={20} />
          <h2 className="font-semibold text-gray-800">Filter Laporan</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="label">Bulan</label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="input-field"
            >
              {months.map(m => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Tahun</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="input-field"
            >
              {years.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Departemen</label>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="input-field"
            >
              <option value="">Semua Departemen</option>
              {departments.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Pegawai</label>
            <select
              value={selectedEmployee}
              onChange={(e) => setSelectedEmployee(e.target.value)}
              className="input-field"
            >
              <option value="">Semua Pegawai</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>{emp.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {report && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="card bg-gradient-to-r from-blue-500 to-blue-600 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-80">Periode</p>
                  <p className="text-xl font-bold">{report.summary.monthName}</p>
                </div>
                <Calendar size={32} className="opacity-80" />
              </div>
            </div>
            <div className="card bg-gradient-to-r from-green-500 to-green-600 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-80">Hari Kerja</p>
                  <p className="text-xl font-bold">{report.summary.totalWorkingDays} Hari</p>
                </div>
                <Clock size={32} className="opacity-80" />
              </div>
            </div>
            <div className="card bg-gradient-to-r from-purple-500 to-purple-600 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-80">Total Pegawai</p>
                  <p className="text-xl font-bold">{report.summary.totalEmployees}</p>
                </div>
                <Users size={32} className="opacity-80" />
              </div>
            </div>
            <div className="card bg-gradient-to-r from-orange-500 to-orange-600 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-80">Rata-rata Kehadiran</p>
                  <p className="text-xl font-bold">{report.summary.avgAttendanceRate}%</p>
                </div>
                <TrendingUp size={32} className="opacity-80" />
              </div>
            </div>
          </div>

          {/* Holiday Info */}
          {report.summary.holidays.length > 0 && (
            <div className="card mb-6 bg-yellow-50 border border-yellow-200">
              <h3 className="font-semibold text-yellow-800 mb-2">
                📅 Hari Libur Bulan Ini ({report.summary.holidayDays} hari)
              </h3>
              <div className="flex flex-wrap gap-2">
                {report.summary.holidays.map((h, i) => (
                  <span key={i} className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm">
                    {new Date(h.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} - {h.name}
                  </span>
                ))}
              </div>
              <p className="text-sm text-yellow-700 mt-2">
                * Weekend ({report.summary.weekendDays} hari) dan hari libur tidak dihitung dalam laporan kehadiran
              </p>
            </div>
          )}

          {/* View Mode Tabs */}
          <div className="flex flex-wrap gap-2 mb-4">
            <button
              onClick={() => setViewMode('summary')}
              className={`px-4 py-2 rounded-full font-medium transition-colors ${
                viewMode === 'summary' 
                  ? 'bg-orange-500 text-white' 
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-400'
              }`}
            >
              Ringkasan Pegawai
            </button>
            <button
              onClick={() => setViewMode('detail')}
              className={`px-4 py-2 rounded-full font-medium transition-colors ${
                viewMode === 'detail' 
                  ? 'bg-orange-500 text-white' 
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-400'
              }`}
            >
              Detail Harian
            </button>
            <button
              onClick={() => setViewMode('department')}
              className={`px-4 py-2 rounded-full font-medium transition-colors ${
                viewMode === 'department' 
                  ? 'bg-orange-500 text-white' 
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-400'
              }`}
            >
              Per Departemen
            </button>
          </div>

          {/* Summary View */}
          {viewMode === 'summary' && (
            <div className="card overflow-hidden">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Ringkasan Kehadiran per Pegawai
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 text-left text-gray-600 text-sm">
                      <th className="px-4 py-3 font-medium">NIP</th>
                      <th className="px-4 py-3 font-medium">Nama</th>
                      <th className="px-4 py-3 font-medium">Departemen</th>
                      <th className="px-4 py-3 font-medium text-center">Hadir</th>
                      <th className="px-4 py-3 font-medium text-center">Terlambat</th>
                      <th className="px-4 py-3 font-medium text-center">Tidak Hadir</th>
                      <th className="px-4 py-3 font-medium text-center">Cuti</th>
                      <th className="px-4 py-3 font-medium text-center">Sakit</th>
                      <th className="px-4 py-3 font-medium text-center">Total Jam</th>
                      <th className="px-4 py-3 font-medium text-center">Lembur</th>
                      <th className="px-4 py-3 font-medium text-center">Kehadiran</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.employees.map((emp) => (
                      <tr key={emp.employee.id} className="border-t hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-gray-800">{emp.employee.nip}</td>
                        <td className="px-4 py-3 text-gray-800">{emp.employee.name}</td>
                        <td className="px-4 py-3 text-gray-600">{emp.employee.department}</td>
                        <td className="px-4 py-3 text-center">
                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm font-medium">
                            {emp.summary.presentDays}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-sm font-medium">
                            {emp.summary.lateDays}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-sm font-medium">
                            {emp.summary.absentDays}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm font-medium">
                            {emp.summary.leaveDays}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-sm font-medium">
                            {emp.summary.sickDays}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center text-gray-600">
                          {emp.summary.totalWorkHours} jam
                        </td>
                        <td className="px-4 py-3 text-center">
                          {emp.summary.overtimeHours > 0 ? (
                            <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-sm font-medium">
                              {emp.summary.overtimeHours} jam
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-16 bg-gray-200 rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${
                                  emp.summary.attendanceRate >= 80 
                                    ? 'bg-green-500' 
                                    : emp.summary.attendanceRate >= 60 
                                      ? 'bg-yellow-500' 
                                      : 'bg-red-500'
                                }`}
                                style={{ width: `${emp.summary.attendanceRate}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium text-gray-700">
                              {emp.summary.attendanceRate}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Detail View */}
          {viewMode === 'detail' && (
            <div className="space-y-6">
              {report.employees.map((emp) => (
                <div key={emp.employee.id} className="card">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-800">{emp.employee.name}</h3>
                      <p className="text-sm text-gray-500">{emp.employee.nip} • {emp.employee.department}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500">Kehadiran:</span>
                      <span className={`font-bold ${
                        emp.summary.attendanceRate >= 80 
                          ? 'text-green-600' 
                          : emp.summary.attendanceRate >= 60 
                            ? 'text-yellow-600' 
                            : 'text-red-600'
                      }`}>
                        {emp.summary.attendanceRate}%
                      </span>
                    </div>
                  </div>

                  {/* Work Hours Summary */}
                  <div className="flex flex-wrap gap-4 mb-4 text-sm">
                    <div className="bg-gray-50 rounded-lg px-3 py-2">
                      <span className="text-gray-500">Total Jam:</span>
                      <span className="font-semibold text-gray-800 ml-1">{emp.summary.totalWorkHours} jam</span>
                    </div>
                    {emp.summary.overtimeHours > 0 && (
                      <div className="bg-purple-50 rounded-lg px-3 py-2">
                        <span className="text-purple-600">Lembur:</span>
                        <span className="font-semibold text-purple-700 ml-1">{emp.summary.overtimeHours} jam</span>
                      </div>
                    )}
                    <div className="bg-blue-50 rounded-lg px-3 py-2">
                      <span className="text-gray-500">Rata-rata/hari:</span>
                      <span className="font-semibold text-gray-800 ml-1">{emp.summary.avgWorkHoursPerDay} jam</span>
                    </div>
                  </div>
                  
                  {/* Calendar Grid */}
                  <div className="grid grid-cols-7 gap-1.5 text-center text-xs mb-2">
                    {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d, i) => (
                      <div key={d} className={`py-2 font-medium ${i >= 5 ? 'text-gray-400' : 'text-gray-500'}`}>{d}</div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1.5">
                    {/* Empty cells for calendar alignment */}
                    {Array.from({ length: emp.firstDayOffset || 0 }).map((_, idx) => (
                      <div key={`empty-${idx}`} className="aspect-square"></div>
                    ))}
                    {emp.dailyDetails.map((day, idx) => {
                      return (
                        <div 
                          key={idx}
                          className={`aspect-square flex flex-col items-center justify-center rounded-xl text-xs font-medium 
                            ${getStatusColor(day.status, day.isWeekend, day.isHoliday)} 
                            ${(day.isWeekend || day.isHoliday) ? 'text-gray-500' : 'text-white'}
                          `}
                          title={`${day.date}: ${day.isWeekend ? 'Weekend' : day.isHoliday ? 'Libur - ' + day.notes : day.status}${day.checkIn ? ' - Masuk: ' + new Date(day.checkIn).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : ''}${day.workHours > 0 ? ' - ' + day.workHours + ' jam' : ''}${day.workHours > 8 ? ' (Lembur ' + (day.workHours - 8).toFixed(1) + ' jam)' : ''}`}
                        >
                          <span>{new Date(day.date).getDate()}</span>
                          {day.workHours > 8 && !day.isWeekend && !day.isHoliday && (
                            <span className="text-[8px] bg-purple-600 text-white px-1 rounded">OT</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Legend */}
                  <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-md bg-emerald-500"></div>
                      <span className="text-xs text-gray-600">Hadir ({emp.summary.presentDays})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-md bg-amber-500"></div>
                      <span className="text-xs text-gray-600">Terlambat ({emp.summary.lateDays})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-md bg-red-400"></div>
                      <span className="text-xs text-gray-600">Tidak Hadir ({emp.summary.absentDays})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-md bg-blue-400"></div>
                      <span className="text-xs text-gray-600">Cuti ({emp.summary.leaveDays})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-md bg-orange-400"></div>
                      <span className="text-xs text-gray-600">Sakit ({emp.summary.sickDays})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-md bg-gray-300"></div>
                      <span className="text-xs text-gray-600">Weekend</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-md bg-gray-400"></div>
                      <span className="text-xs text-gray-600">Libur</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Department View */}
          {viewMode === 'department' && departmentReport && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Building className="text-blue-600" size={24} />
                Ringkasan per Departemen
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 text-left text-gray-600 text-sm">
                      <th className="px-4 py-3 font-medium">Departemen</th>
                      <th className="px-4 py-3 font-medium text-center">Jumlah Pegawai</th>
                      <th className="px-4 py-3 font-medium text-center">Hadir</th>
                      <th className="px-4 py-3 font-medium text-center">Terlambat</th>
                      <th className="px-4 py-3 font-medium text-center">Tidak Hadir</th>
                      <th className="px-4 py-3 font-medium text-center">Cuti</th>
                      <th className="px-4 py-3 font-medium text-center">Sakit</th>
                      <th className="px-4 py-3 font-medium text-center">Tingkat Kehadiran</th>
                    </tr>
                  </thead>
                  <tbody>
                    {departmentReport.departments.map((dept) => (
                      <tr key={dept.department} className="border-t hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-gray-800">{dept.department}</td>
                        <td className="px-4 py-3 text-center text-gray-600">{dept.employeeCount}</td>
                        <td className="px-4 py-3 text-center">
                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm font-medium">
                            {dept.presentCount}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-sm font-medium">
                            {dept.lateCount}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-sm font-medium">
                            {dept.absentCount}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm font-medium">
                            {dept.leaveCount}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-sm font-medium">
                            {dept.sickCount}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-20 bg-gray-200 rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${
                                  parseFloat(dept.attendanceRate) >= 80 
                                    ? 'bg-green-500' 
                                    : parseFloat(dept.attendanceRate) >= 60 
                                      ? 'bg-yellow-500' 
                                      : 'bg-red-500'
                                }`}
                                style={{ width: `${dept.attendanceRate}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium text-gray-700">
                              {dept.attendanceRate}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Reports;
