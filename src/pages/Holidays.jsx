import { useEffect, useState } from 'react';
import { holidayApi } from '../services/api';
import { 
  Calendar, 
  Plus, 
  Edit, 
  Trash2,
  X
} from 'lucide-react';
import toast from 'react-hot-toast';

function Holidays() {
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState(null);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [formData, setFormData] = useState({
    date: '',
    name: '',
    description: '',
  });

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);

  useEffect(() => {
    fetchHolidays();
  }, [selectedYear]);

  const fetchHolidays = async () => {
    try {
      setLoading(true);
      const response = await holidayApi.getAll({ year: selectedYear });
      setHolidays(response.data);
    } catch (error) {
      toast.error('Gagal memuat data hari libur');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (holiday = null) => {
    if (holiday) {
      setEditingHoliday(holiday);
      setFormData({
        date: holiday.date.split('T')[0],
        name: holiday.name,
        description: holiday.description || '',
      });
    } else {
      setEditingHoliday(null);
      setFormData({
        date: '',
        name: '',
        description: '',
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingHoliday(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingHoliday) {
        await holidayApi.update(editingHoliday.id, formData);
        toast.success('Hari libur berhasil diperbarui');
      } else {
        await holidayApi.create(formData);
        toast.success('Hari libur berhasil ditambahkan');
      }
      closeModal();
      fetchHolidays();
    } catch (error) {
      const message = error.response?.data?.error || 'Terjadi kesalahan';
      toast.error(message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus hari libur ini?')) return;
    
    try {
      await holidayApi.delete(id);
      toast.success('Hari libur berhasil dihapus');
      fetchHolidays();
    } catch (error) {
      toast.error('Gagal menghapus hari libur');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const getDayName = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('id-ID', { weekday: 'long' });
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Kelola Hari Libur</h1>
        <button onClick={() => openModal()} className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Tambah Hari Libur
        </button>
      </div>

      {/* Year Filter */}
      <div className="card mb-6">
        <div className="flex items-center gap-4">
          <Calendar className="text-gray-400" size={20} />
          <label className="text-sm font-medium text-gray-700">Tahun:</label>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="input-field w-auto"
          >
            {years.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <span className="text-sm text-gray-500">
            Total: {holidays.length} hari libur
          </span>
        </div>
      </div>

      {/* Holiday List */}
      <div className="card">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : holidays.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 text-left text-gray-600 text-sm">
                  <th className="px-4 py-3 font-medium">Tanggal</th>
                  <th className="px-4 py-3 font-medium">Hari</th>
                  <th className="px-4 py-3 font-medium">Nama Hari Libur</th>
                  <th className="px-4 py-3 font-medium">Keterangan</th>
                  <th className="px-4 py-3 font-medium text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {holidays.map((holiday) => (
                  <tr key={holiday.id} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">
                      {new Date(holiday.date).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {getDayName(holiday.date)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-2">
                        <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                        {holiday.name}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {holiday.description || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openModal(holiday)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(holiday.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Hapus"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <Calendar className="mx-auto mb-3 text-gray-300" size={48} />
            <p>Tidak ada hari libur untuk tahun {selectedYear}</p>
          </div>
        )}
      </div>

      {/* Calendar Preview */}
      {holidays.length > 0 && (
        <div className="card mt-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Kalender Hari Libur {selectedYear}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {holidays.map((holiday) => (
              <div 
                key={holiday.id}
                className="bg-red-50 border border-red-200 rounded-lg p-3 text-center"
              >
                <p className="text-2xl font-bold text-red-600">
                  {new Date(holiday.date).getDate()}
                </p>
                <p className="text-xs text-gray-600">
                  {new Date(holiday.date).toLocaleDateString('id-ID', { month: 'short' })}
                </p>
                <p className="text-xs text-gray-800 mt-1 font-medium truncate" title={holiday.name}>
                  {holiday.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-semibold text-gray-800">
                {editingHoliday ? 'Edit Hari Libur' : 'Tambah Hari Libur Baru'}
              </h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div>
                <label className="label">Tanggal *</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  className="input-field"
                />
              </div>
              
              <div>
                <label className="label">Nama Hari Libur *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="input-field"
                  placeholder="Contoh: Hari Kemerdekaan RI"
                />
              </div>
              
              <div>
                <label className="label">Keterangan</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="input-field"
                  rows={3}
                  placeholder="Keterangan tambahan (opsional)"
                />
              </div>
              
              <div className="flex justify-end gap-3 pt-4 border-t">
                <button type="button" onClick={closeModal} className="btn-secondary">
                  Batal
                </button>
                <button type="submit" className="btn-primary">
                  {editingHoliday ? 'Simpan Perubahan' : 'Tambah'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Holidays;
