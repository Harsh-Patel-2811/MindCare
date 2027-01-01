
import Sidebar from "../../components/Sidebar";

function Settings() {
  return (
    <div className="min-h-screen bg-[#F8F7FC] flex">
      <Sidebar />

      <main className="flex-1 min-w-0 p-6 md:p-10">

        <h1 className="text-3xl font-bold text-gray-800">
          Settings ⚙️
        </h1>

        <p className="text-gray-500 mt-2">
          Manage your account and application preferences.
        </p>

        <div className="bg-white p-8 rounded-2xl shadow-sm mt-8">

          <h2 className="text-xl font-bold text-gray-800 mb-6">
            Account Settings
          </h2>

          <div className="border-b pb-5 mb-5">
            <h3 className="font-semibold text-gray-800">
              Profile Information
            </h3>
            <p className="text-sm text-gray-500 mt-2">
              View and manage your student profile.
            </p>
          </div>

          <div className="border-b pb-5 mb-5">
            <h3 className="font-semibold text-gray-800">
              Privacy & Security
            </h3>
            <p className="text-sm text-gray-500 mt-2">
              Manage your privacy and account security preferences.
            </p>
          </div>

          <div className="border-b pb-5 mb-5">
            <h3 className="font-semibold text-gray-800">
              Notifications
            </h3>
            <p className="text-sm text-gray-500 mt-2">
              Manage your notification preferences.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-800">
              Help & Support
            </h3>
            <p className="text-sm text-gray-500 mt-2">
              Find help and information about MindCare.
            </p>
          </div>

        </div>

      </main>
    </div>
  );
}

export default Settings;
