import Icon from '../../../components/Icon/Icon';

const AdminUserViewDetails = ({ user, onClose }) => {
  if (!user) return null;

  const formatRole = (role) => {
    if (!role) return '-';
    return role
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/(^\w|\s\w)/g, (m) => m.toUpperCase());
  };

  const formatDate = (date) => {
    if (!date) return '-';

    const d = new Date(date);

    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();

    return `${day}/${month}/${year} ${d.toLocaleTimeString()}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white w-[600px] max-h-[80vh] overflow-y-auto rounded-2xl shadow-xl p-6 relative">
        {/* Header */}
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h2 className="text-xl font-semibold ">User Details</h2>
          {/* <button onClick={onClose}>
            <Icon name="Close" className="w-10 h-10" />
          </button> */}
        </div>

        {/* Body */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <Detail label="Name" value={user.name} />
          <Detail label="Email" value={user.email} />
          <Detail label="Contact" value={user.contact_no} />
          <Detail label="Role" value={formatRole(user.role)} />

          <Detail label="Status" value={user.isBlocked ? 'Blocked' : 'Active'} />

          <Detail label="Entity Name" value={user.entity_name || '-'} />

          <Detail label="Entity Address" value={user.entity_address || '-'} />

          <Detail label="Created At" value={formatDate(user.createdAt)} />
        </div>

        {/* Footer */}
        <div className="flex justify-end mt-6">
          <button onClick={onClose} className="px-5 py-1 bg-primary hover:bg-gray-300 rounded-lg">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

const Detail = ({ label, value }) => (
  <div>
    <p className="text-primary text-base font-medium">{label}</p>
    <p className="text-sm">{value || '-'}</p>
  </div>
);

export default AdminUserViewDetails;
