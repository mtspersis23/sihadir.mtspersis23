import { DashboardLayout } from "../components/dashboard-layout";

export default function TeachersPage() {
  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h2 className="text-headline-md font-headline-md font-bold text-on-surface">Teacher Management</h2>
          <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">Manage teaching staff directory and details.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button className="flex items-center gap-2 px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm font-label-md text-on-surface hover:bg-surface-container-low transition-colors shadow-sm cursor-pointer">
            <span className="material-symbols-outlined text-sm">filter_list</span>
            Filter
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary rounded-lg text-body-sm font-label-md text-on-primary hover:bg-primary-container transition-colors shadow-sm cursor-pointer font-bold">
            <span className="material-symbols-outlined text-sm">add</span>
            Add Teacher
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-surface-variant bg-surface-container-lowest text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">
                <th className="py-4 px-6 font-semibold">Teacher</th>
                <th className="py-4 px-6 font-semibold">NIP</th>
                <th className="py-4 px-6 font-semibold">Subject</th>
                <th className="py-4 px-6 font-semibold">Contact</th>
                <th className="py-4 px-6 font-semibold">Status</th>
                <th className="py-4 px-6 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-body-sm font-body-sm text-on-surface divide-y divide-surface-variant">
              {/* Row 1 */}
              <tr className="hover:bg-surface-container-low transition-colors group">
                <td className="py-3 px-6 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-primary font-bold">AF</div>
                  <span className="font-semibold">Ahmad Fauzi, S.Pd</span>
                </td>
                <td className="py-3 px-6 text-on-surface-variant">198005122005011003</td>
                <td className="py-3 px-6">Mathematics</td>
                <td className="py-3 px-6 text-on-surface-variant">0812-3456-7890</td>
                <td className="py-3 px-6">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#ECFDF5] text-[#047857]">Active</span>
                </td>
                <td className="py-3 px-6 text-right space-x-2">
                  <button className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"><span className="material-symbols-outlined text-[20px]">visibility</span></button>
                  <button className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"><span className="material-symbols-outlined text-[20px]">edit</span></button>
                  <button className="text-on-surface-variant hover:text-error transition-colors cursor-pointer"><span className="material-symbols-outlined text-[20px]">delete</span></button>
                </td>
              </tr>
              {/* Row 2 */}
              <tr className="hover:bg-surface-container-low transition-colors group">
                <td className="py-3 px-6 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-primary font-bold">SA</div>
                  <span className="font-semibold">Siti Aminah, M.Ag</span>
                </td>
                <td className="py-3 px-6 text-on-surface-variant">198510222010122001</td>
                <td className="py-3 px-6">Islamic Studies</td>
                <td className="py-3 px-6 text-on-surface-variant">0813-9876-5432</td>
                <td className="py-3 px-6">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#ECFDF5] text-[#047857]">Active</span>
                </td>
                <td className="py-3 px-6 text-right space-x-2">
                  <button className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"><span className="material-symbols-outlined text-[20px]">visibility</span></button>
                  <button className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"><span className="material-symbols-outlined text-[20px]">edit</span></button>
                  <button className="text-on-surface-variant hover:text-error transition-colors cursor-pointer"><span className="material-symbols-outlined text-[20px]">delete</span></button>
                </td>
              </tr>
              {/* Row 3 */}
              <tr className="hover:bg-surface-container-low transition-colors group">
                <td className="py-3 px-6 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-primary font-bold opacity-70">BS</div>
                  <span className="font-semibold text-on-surface-variant">Budi Santoso, Drs.</span>
                </td>
                <td className="py-3 px-6 text-on-surface-variant">197002151995121002</td>
                <td className="py-3 px-6">Indonesian Language</td>
                <td className="py-3 px-6 text-on-surface-variant">0856-1122-3344</td>
                <td className="py-3 px-6">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-error-container text-on-error-container">Inactive</span>
                </td>
                <td className="py-3 px-6 text-right space-x-2">
                  <button className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"><span className="material-symbols-outlined text-[20px]">visibility</span></button>
                  <button className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"><span className="material-symbols-outlined text-[20px]">edit</span></button>
                  <button className="text-on-surface-variant hover:text-error transition-colors cursor-pointer"><span className="material-symbols-outlined text-[20px]">delete</span></button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        <div className="px-6 py-4 border-t border-outline-variant flex items-center justify-between bg-surface-container-lowest">
          <div className="text-body-sm text-on-surface-variant">
            Showing <span className="font-medium text-on-surface">1</span> to <span className="font-medium text-on-surface">3</span> of <span className="font-medium text-on-surface">24</span> results
          </div>
          <div className="flex gap-2">
            <button className="px-3 py-1 border border-outline-variant rounded-md text-sm text-on-surface-variant hover:bg-surface-container disabled:opacity-50 cursor-pointer" disabled>Previous</button>
            <button className="px-3 py-1 border border-primary bg-primary text-on-primary rounded-md text-sm cursor-pointer">1</button>
            <button className="px-3 py-1 border border-outline-variant rounded-md text-sm text-on-surface hover:bg-surface-container cursor-pointer">2</button>
            <button className="px-3 py-1 border border-outline-variant rounded-md text-sm text-on-surface hover:bg-surface-container cursor-pointer">3</button>
            <button className="px-3 py-1 border border-outline-variant rounded-md text-sm text-on-surface-variant hover:bg-surface-container cursor-pointer">Next</button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
