import { useEffect, useState } from 'react';
import { attendanceApi, employeeApi } from '../services/api';
import { 
  Users, 
  UserCheck, 
  UserX, 
  Clock, 
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [recentAttendance, setRecentAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [summaryRes, attendanceRes] = await Promise.all([
        attendanceApi.getTodaySummary(),
        attendanceApi.getAll({ limit: 10 }),
      ]);
      setSummary(summaryRes.data);
      setRecentAttendance(attendanceRes.data.slice(0, 10));
    } catch (error) {
      toast.error('Gagal memuat data dashboard');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = summary ? [
    { 
      title: 'Total Pegawai', 
      value: summary.totalEmployees, 
      icon: Users, 
      color: 'text-blue-500',
      bgColor: 'bg-white border border-gray-100'
    },
    { 
      title: 'Hadir Hari Ini', 
      value: summary.present + summary.late, 
      icon: UserCheck, 
      color: 'text-emerald-500',
      bgColor: 'bg-white border border-gray-100'
    },
    { 
      title: 'Terlambat', 
      value: summary.late, 
      icon: Clock, 
      color: 'text-amber-500',
      bgColor: 'bg-white border border-gray-100'
    },
    { 
      title: 'Tidak Hadir', 
      value: summary.absent + summary.leave + summary.sick, 
      icon: UserX, 
      color: 'text-red-400',
      bgColor: 'bg-white border border-gray-100'
    },
    { 
      title: 'Tingkat Kehadiran', 
      value: `${summary.attendanceRate}%`, 
      icon: TrendingUp, 
      color: 'text-orange-500',
      bgColor: 'bg-white border border-gray-100'
    },
  ] : [];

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
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || styles.absent}`}>
        {labels[status] || status}
      </span>
    );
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
      <div className="mb-6">
        <p className="text-sm text-gray-500">Welcome Back</p>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard <span className="text-orange-500">Absensi</span></h1>
      </div>
      
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {statCards.map((stat, index) => (
          <div key={index} className={`rounded-2xl shadow-sm p-5 ${stat.bgColor}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-xl bg-gray-50`}>
                <stat.icon size={24} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Stats */}
      {summary && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Today's Attendance Breakdown */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Ringkasan Kehadiran Hari Ini
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Hadir Tepat Waktu</span>
                <span className="font-semibold text-green-600">{summary.present}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Terlambat</span>
                <span className="font-semibold text-yellow-600">{summary.late}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Cuti</span>
                <span className="font-semibold text-blue-600">{summary.leave}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Sakit</span>
                <span className="font-semibold text-orange-600">{summary.sick}</span>
              </div>
              <div className="flex items-center justify-between border-t pt-3">
                <span className="text-gray-600">Belum Absen</span>
                <span className="font-semibold text-red-600">{summary.absent}</span>
              </div>
            </div>
          </div>

          {/* Attendance Progress */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Progress Kehadiran
            </h2>
            <div className="relative pt-1">
              <div className="flex mb-2 items-center justify-between">
                <div>
                  <span className="text-xs font-semibold inline-block py-1 px-3 uppercase rounded-full text-orange-600 bg-orange-100">
                    Kehadiran
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold inline-block text-orange-600">
                    {summary.attendanceRate}%
                  </span>
                </div>
              </div>
              <div className="overflow-hidden h-3 mb-4 text-xs flex rounded-full bg-gray-100">
                <div 
                  style={{ width: `${summary.attendanceRate}%` }}
                  className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-orange-400 to-orange-500 transition-all duration-500 rounded-full"
                ></div>
              </div>
            </div>
            <p className="text-sm text-gray-500 mt-4">
              {summary.present + summary.late} dari {summary.totalEmployees} pegawai sudah melakukan absensi hari ini.
            </p>
          </div>
        </div>
      )}

      {/* Recent Attendance */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Aktivitas Absensi Terbaru
        </h2>
        {recentAttendance.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-gray-500 text-sm border-b">
                  <th className="pb-3 font-medium">Pegawai</th>
                  <th className="pb-3 font-medium">Tanggal</th>
                  <th className="pb-3 font-medium">Check In</th>
                  <th className="pb-3 font-medium">Check Out</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentAttendance.map((record) => (
                  <tr key={record.id} className="border-b last:border-0">
                    <td className="py-3">
                      <div>
                        <p className="font-medium text-gray-800">{record.employee?.name}</p>
                        <p className="text-sm text-gray-500">{record.employee?.department}</p>
                      </div>
                    </td>
                    <td className="py-3 text-gray-600">
                      {new Date(record.date).toLocaleDateString('id-ID')}
                    </td>
                    <td className="py-3 text-gray-600">
                      {record.checkIn 
                        ? new Date(record.checkIn).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
                        : '-'
                      }
                    </td>
                    <td className="py-3 text-gray-600">
                      {record.checkOut 
                        ? new Date(record.checkOut).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
                        : '-'
                      }
                    </td>
                    <td className="py-3">
                      {getStatusBadge(record.status)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <AlertCircle className="mx-auto mb-2" size={32} />
            <p>Belum ada data absensi hari ini</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
