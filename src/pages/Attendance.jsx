import { useEffect, useState } from 'react';
import { attendanceApi, employeeApi } from '../services/api';
import { 
  Clock, 
  LogIn, 
  LogOut, 
  Calendar,
  Search,
  Filter,
  AlertCircle,
  CheckCircle,
  XCircle,
  Briefcase,
  Thermometer
} from 'lucide-react';
import toast from 'react-hot-toast';

function Attendance() {
  const [employees, setEmployees] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [filterStatus, setFilterStatus] = useState('');
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [attendanceStatus, setAttendanceStatus] = useState(null);
  const [notes, setNotes] = useState('');
  const [leaveData, setLeaveData] = useState({
    employeeId: '',
    date: new Date().toISOString().split('T')[0],
    status: 'leave',
    notes: '',
  });

  useEffect(() => {
    fetchEmployees();
    fetchAttendanceRecords();
  }, []);

  useEffect(() => {
    if (selectedEmployee) {
      fetchAttendanceStatus();
    }
  }, [selectedEmployee]);

  const fetchEmployees = async () => {
    try {
      const response = await employeeApi.getAll({ isActive: 'true' });
      setEmployees(response.data);
    } catch (error) {
      toast.error('Gagal memuat data pegawai');
    }
  };

  const fetchAttendanceRecords = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterStatus) params.status = filterStatus;
      const response = await attendanceApi.getAll(params);
      setAttendanceRecords(response.data);
    } catch (error) {
      toast.error('Gagal memuat data absensi');
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendanceStatus = async () => {
    try {
      const response = await attendanceApi.getStatus(selectedEmployee);
      setAttendanceStatus(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCheckIn = async () => {
    if (!selectedEmployee) {
      toast.error('Pilih pegawai terlebih dahulu');
      return;
    }
    
    try {
      const response = await attendanceApi.checkIn({
        employeeId: parseInt(selectedEmployee),
        notes,
      });
      toast.success(response.data.message);
      setNotes('');
      setShowCheckInModal(false);
      fetchAttendanceStatus();
      fetchAttendanceRecords();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Gagal melakukan check-in');
    }
  };

  const handleCheckOut = async () => {
    if (!selectedEmployee) {
      toast.error('Pilih pegawai terlebih dahulu');
      return;
    }
    
    try {
      const response = await attendanceApi.checkOut({
        employeeId: parseInt(selectedEmployee),
        notes,
      });
      toast.success(response.data.message);
      setNotes('');
      fetchAttendanceStatus();
      fetchAttendanceRecords();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Gagal melakukan check-out');
    }
  };

  const handleRequestLeave = async (e) => {
    e.preventDefault();
    if (!leaveData.employeeId) {
      toast.error('Pilih pegawai terlebih dahulu');
      return;
    }
    
    try {
      await attendanceApi.requestLeave(leaveData);
      toast.success(`Permohonan ${leaveData.status === 'leave' ? 'cuti' : 'sakit'} berhasil diajukan`);
      setShowLeaveModal(false);
      setLeaveData({
        employeeId: '',
        date: new Date().toISOString().split('T')[0],
        status: 'leave',
        notes: '',
      });
      fetchAttendanceRecords();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Gagal mengajukan permohonan');
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      present: 'bg-green-100 text-green-800',
      late: 'bg-yellow-100 text-yellow-800',
      absent: 'bg-red-100 text-red-800',
      leave: 'bg-blue-100 text-blue-800',
      sick: 'bg-orange-100 text-orange-800',
    };
    const labels = {
      present: 'Hadir',
      late: 'Terlambat',
      absent: 'Tidak Hadir',
      leave: 'Cuti',
      sick: 'Sakit',
    };
    const icons = {
      present: CheckCircle,
      late: Clock,
      absent: XCircle,
      leave: Briefcase,
      sick: Thermometer,
    };
    const Icon = icons[status] || AlertCircle;
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${styles[status] || styles.absent}`}>
        <Icon size={12} />
        {labels[status] || status}
      </span>
    );
  };

  const currentTime = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Modul Absensi</h1>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Check In/Out Card */}
        <div className="lg:col-span-2 card">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Clock className="text-blue-600" size={24} />
            Absensi Cepat
          </h2>
          
          <div className="mb-4">
            <label className="label">Pilih Pegawai</label>
            <select
              value={selectedEmployee}
              onChange={(e) => setSelectedEmployee(e.target.value)}
              className="input-field"
            >
              <option value="">-- Pilih Pegawai --</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>
                  {emp.nip} - {emp.name}
                </option>
              ))}
            </select>
          </div>

          {attendanceStatus && selectedEmployee && (
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <p className="text-sm text-gray-600 mb-2">
                Status hari ini untuk <strong>{attendanceStatus.employee?.name}</strong>:
              </p>
              {attendanceStatus.attendance ? (
                <div className="space-y-2">
                  <p className="text-sm">
                    Status: {getStatusBadge(attendanceStatus.attendance.status)}
                  </p>
                  {attendanceStatus.attendance.checkIn && (
                    <p className="text-sm text-gray-600">
                      Check-in: {new Date(attendanceStatus.attendance.checkIn).toLocaleTimeString('id-ID')}
                    </p>
                  )}
                  {attendanceStatus.attendance.checkOut && (
                    <p className="text-sm text-gray-600">
                      Check-out: {new Date(attendanceStatus.attendance.checkOut).toLocaleTimeString('id-ID')}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-orange-600">Belum melakukan absensi hari ini</p>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setShowCheckInModal(true)}
              disabled={!selectedEmployee || !attendanceStatus?.canCheckIn}
              className="btn-success flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <LogIn size={20} />
              Check In
            </button>
            <button
              onClick={handleCheckOut}
              disabled={!selectedEmployee || !attendanceStatus?.canCheckOut}
              className="btn-danger flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <LogOut size={20} />
              Check Out
            </button>
            <button
              onClick={() => setShowLeaveModal(true)}
              className="btn-secondary flex items-center gap-2"
            >
              <Calendar size={20} />
              Ajukan Cuti/Sakit
            </button>
          </div>
        </div>

        {/* Current Time Card */}
        <div className="card bg-gradient-to-br from-blue-600 to-blue-800 text-white">
          <h3 className="text-sm font-medium opacity-80 mb-2">Waktu Sekarang</h3>
          <p className="text-4xl font-bold mb-4">{currentTime}</p>
          <p className="text-sm opacity-80">
            {new Date().toLocaleDateString('id-ID', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
          <div className="mt-4 pt-4 border-t border-white/20 space-y-2">
            <div>
              <p className="text-sm opacity-80">Jam Kerja Normal</p>
              <p className="font-semibold">08:00 - 17:00 (8 jam)</p>
            </div>
            <div>
              <p className="text-sm opacity-80">Lembur</p>
              <p className="font-semibold">Checkout &gt; 17:00 (lebih dari 8 jam)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Info Box */}
      <div className="mb-6 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-100 rounded-xl p-4">
        <h3 className="font-semibold text-gray-800 mb-2">📋 Keterangan Jam Kerja</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-500"></span>
            <span className="text-gray-600"><strong>Normal:</strong> Kerja 8 jam (08:00-17:00)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-purple-500"></span>
            <span className="text-gray-600"><strong>Lembur:</strong> Kerja &gt; 8 jam (checkout setelah 17:00)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
            <span className="text-gray-600"><strong>Terlambat:</strong> Check-in setelah 08:00</span>
          </div>
        </div>
      </div>

      {/* Filter & Records */}
      <div className="card">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Riwayat Absensi</h2>
          <div className="flex items-center gap-2">
            <Filter size={20} className="text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setTimeout(fetchAttendanceRecords, 100);
              }}
              className="input-field w-auto"
            >
              <option value="">Semua Status</option>
              <option value="present">Hadir</option>
              <option value="late">Terlambat</option>
              <option value="leave">Cuti</option>
              <option value="sick">Sakit</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : attendanceRecords.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 text-left text-gray-600 text-sm">
                  <th className="px-4 py-3 font-medium">Pegawai</th>
                  <th className="px-4 py-3 font-medium">Tanggal</th>
                  <th className="px-4 py-3 font-medium">Check In</th>
                  <th className="px-4 py-3 font-medium">Check Out</th>
                  <th className="px-4 py-3 font-medium">Durasi Kerja</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Catatan</th>
                </tr>
              </thead>
              <tbody>
                {attendanceRecords.map((record) => {
                  const workHours = record.workHours || 0;
                  const isOvertime = workHours > 8;
                  const overtimeHours = isOvertime ? (workHours - 8).toFixed(1) : 0;
                  
                  return (
                  <tr key={record.id} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-800">{record.employee?.name}</p>
                        <p className="text-xs text-gray-500">{record.employee?.nip}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {new Date(record.date).toLocaleDateString('id-ID', {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-4 py-3">
                      {record.checkIn ? (
                        <div>
                          <span className="font-medium text-gray-800">
                            {new Date(record.checkIn).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {record.status === 'late' && (
                            <span className="block text-xs text-yellow-600">Telat masuk</span>
                          )}
                        </div>
                      ) : '-'}
                    </td>
                    <td className="px-4 py-3">
                      {record.checkOut ? (
                        <div>
                          <span className="font-medium text-gray-800">
                            {new Date(record.checkOut).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {isOvertime && (
                            <span className="block text-xs text-purple-600">Lembur</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400">Belum checkout</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {workHours > 0 ? (
                        <div>
                          <span className="font-medium text-gray-800">{workHours.toFixed(1)} jam</span>
                          {isOvertime ? (
                            <div className="flex items-center gap-1 mt-0.5">
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-700">
                                +{overtimeHours} jam lembur
                              </span>
                            </div>
                          ) : workHours >= 8 ? (
                            <span className="block text-xs text-green-600">✓ Normal</span>
                          ) : (
                            <span className="block text-xs text-gray-500">Kurang {(8 - workHours).toFixed(1)} jam</span>
                          )}
                        </div>
                      ) : '-'}
                    </td>
                    <td className="px-4 py-3">
                      {getStatusBadge(record.status)}
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-sm max-w-xs truncate">
                      {record.notes || '-'}
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <AlertCircle className="mx-auto mb-3 text-gray-300" size={48} />
            <p>Tidak ada data absensi</p>
          </div>
        )}
      </div>

      {/* Check In Modal */}
      {showCheckInModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-4 border-b">
              <h2 className="text-lg font-semibold text-gray-800">Check In</h2>
            </div>
            <div className="p-4 space-y-4">
              <div className="text-center py-4">
                <p className="text-4xl font-bold text-blue-600">{currentTime}</p>
                <p className="text-gray-500 mt-2">
                  {new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}
                </p>
              </div>
              <div>
                <label className="label">Catatan (opsional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="input-field"
                  rows={3}
                  placeholder="Tambahkan catatan..."
                />
              </div>
              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => {
                    setShowCheckInModal(false);
                    setNotes('');
                  }} 
                  className="btn-secondary"
                >
                  Batal
                </button>
                <button onClick={handleCheckIn} className="btn-success">
                  Konfirmasi Check In
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Leave Request Modal */}
      {showLeaveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-4 border-b">
              <h2 className="text-lg font-semibold text-gray-800">Ajukan Cuti/Sakit</h2>
            </div>
            <form onSubmit={handleRequestLeave} className="p-4 space-y-4">
              <div>
                <label className="label">Pegawai *</label>
                <select
                  value={leaveData.employeeId}
                  onChange={(e) => setLeaveData({ ...leaveData, employeeId: e.target.value })}
                  required
                  className="input-field"
                >
                  <option value="">-- Pilih Pegawai --</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.nip} - {emp.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Tanggal *</label>
                <input
                  type="date"
                  value={leaveData.date}
                  onChange={(e) => setLeaveData({ ...leaveData, date: e.target.value })}
                  required
                  className="input-field"
                />
              </div>
              <div>
                <label className="label">Jenis *</label>
                <select
                  value={leaveData.status}
                  onChange={(e) => setLeaveData({ ...leaveData, status: e.target.value })}
                  required
                  className="input-field"
                >
                  <option value="leave">Cuti</option>
                  <option value="sick">Sakit</option>
                </select>
              </div>
              <div>
                <label className="label">Keterangan</label>
                <textarea
                  value={leaveData.notes}
                  onChange={(e) => setLeaveData({ ...leaveData, notes: e.target.value })}
                  className="input-field"
                  rows={3}
                  placeholder="Alasan cuti/sakit..."
                />
              </div>
              <div className="flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setShowLeaveModal(false)} 
                  className="btn-secondary"
                >
                  Batal
                </button>
                <button type="submit" className="btn-primary">
                  Ajukan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Attendance;
