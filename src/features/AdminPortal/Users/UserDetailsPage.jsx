import { useParams, useNavigate } from 'react-router-dom';
import Loading from '../../../components/Loading';
import { useGetUserByIdQuery } from '../../../store/services/userApi';

const UserDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading } = useGetUserByIdQuery(id);

  if (isLoading) return <Loading />;

  const user = data?.data?.user;

  if (!user) return <p>User not found</p>;

  const formatRole = (role) => role?.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());

  const formatDate = (date) => {
    if (!date) return 'N/A';

    const parsed = new Date(date);
    if (isNaN(parsed)) return 'N/A';

    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(parsed);
  };

  const Detail = ({ label, value }) => {
    const displayValue =
      value === null || value === undefined || (typeof value === 'string' && value.trim() === '')
        ? 'N/A'
        : value;

    return (
      <div>
        <p className="text-[#0d9488] text-base font-medium mb-1">{label}</p>
        <p className="text-sm">{displayValue}</p>
      </div>
    );
  };

  return (
    <>
      <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:px-4 lg:py-4">
        <div className="max-w-7xl mx-auto">
          {/* Back Button */}
          <button
            onClick={() => navigate(-1)}
            className="mb-6 inline-flex items-center bg-[#0d9488] text-white px-4 py-1.5 rounded"
          >
            ← Back
          </button>

          {/* PAGE TITLE */}
          <h1 className="text-3xl font-extrabold mb-6">User Details</h1>

          {/* PROFILE CARD */}
          <div className="bg-white rounded-xl shadow-md p-6 mb-6 flex items-center gap-6">
            <div className="h-24 w-24 rounded-full overflow-hidden border shadow">
              {user.profile_img ? (
                <img src={user.profile_img} alt="profile" className="w-full h-full object-cover" />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                  No Image
                </div>
              )}
            </div>

            <div>
              <h2 className="text-2xl font-bold">{user.name}</h2>
              <p className="text-gray-500">{formatRole(user.role)}</p>
            </div>
          </div>

          {/* PERSONAL INFO CARD */}
          <div className="bg-white rounded-xl shadow-md p-6 mb-6">
            <h2 className="text-2xl font-bold mb-6 border-b pb-3">Personal Information</h2>

            <div className="grid md:grid-cols-2 gap-6">
              <Detail label="Name" value={user.name} />
              <Detail label="Email" value={user.email} />
              <Detail label="Contact Number" value={user.contact_no} />
              <Detail label="Role" value={formatRole(user.role)} />
              <Detail label="Bio" value={user.bio} />
              <Detail label="Created At" value={formatDate(user.createdAt)} />
              <Detail
                label="Verified"
                value={
                  <span
                    className={`px-2 py-1 rounded-lg text-sm font-semibold ${
                      user.isVerified ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {user.isVerified ? 'Verified' : 'Not Verified'}
                  </span>
                }
              />

              <Detail
                label="Blocked"
                value={
                  <span
                    className={`px-2 py-1 rounded-lg text-sm font-semibold ${
                      user.isBlocked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                    }`}
                  >
                    {user.isBlocked ? 'Blocked' : 'Active'}
                  </span>
                }
              />
            </div>
          </div>

          {/* ADDRESS CARD */}
          <div className="bg-white rounded-xl shadow-md p-6 mb-6">
            <h2 className="text-2xl font-bold mb-6 border-b pb-3">Residential Address</h2>

            <div className="grid md:grid-cols-2 gap-6">
              <Detail label="Street" value={user.address?.street} />
              <Detail label="City" value={user.address?.city} />
              <Detail label="State" value={user.address?.state} />
              <Detail label="Pincode" value={user.address?.pincode} />
              <Detail label="Country" value={user.address?.country} />
            </div>
          </div>

          {/* WORK LOCATION CARD */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-bold mb-6 border-b pb-3">Work Location</h2>

            <div className="grid md:grid-cols-2 gap-6">
              <Detail label="Street" value={user.workLocation?.street} />
              <Detail label="City" value={user.workLocation?.city} />
              <Detail label="State" value={user.workLocation?.state} />
              <Detail label="Pincode" value={user.workLocation?.pincode} />
              <Detail label="Country" value={user.workLocation?.country} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserDetailsPage;
