import { DashboardLayout } from "../components/dashboard-layout";

export default function StudentsPage() {
  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-headline-lg font-headline-lg text-on-background font-bold">Student Management</h2>
          <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">Manage student records, enrollments, and details.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-surface text-on-surface border border-outline-variant rounded-lg text-label-md font-label-md hover:bg-surface-container-low transition-colors shadow-sm cursor-pointer">
            <span className="material-symbols-outlined text-sm">file_upload</span>
            Import Excel
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-surface text-on-surface border border-outline-variant rounded-lg text-label-md font-label-md hover:bg-surface-container-low transition-colors shadow-sm cursor-pointer">
            <span className="material-symbols-outlined text-sm">file_download</span>
            Export Excel
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg text-label-md font-label-md hover:bg-primary/90 transition-colors shadow-sm cursor-pointer font-bold">
            <span className="material-symbols-outlined text-sm">add</span>
            Add Student
          </button>
        </div>
      </div>

      {/* Filters & Data Table Container */}
      <div className="bg-surface rounded-xl shadow-level-1 border border-outline-variant/50 overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-outline-variant/30 flex flex-col sm:flex-row gap-4 justify-between bg-white">
          <div className="relative w-full sm:w-72">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50">search</span>
            <input 
              className="w-full pl-10 pr-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" 
              placeholder="Search by Name or NIS..." 
              type="text" 
            />
          </div>
          <div className="flex items-center gap-3">
            <select className="px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none cursor-pointer">
              <option value="">Filter by Grade</option>
              <option value="7">Grade 7</option>
              <option value="8">Grade 8</option>
              <option value="9">Grade 9</option>
            </select>
            <select className="px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none cursor-pointer">
              <option value="">Filter by Class</option>
              <option value="7A">7A</option>
              <option value="7B">7B</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant text-[12px] font-semibold uppercase tracking-wider">
                <th className="py-3 px-4 w-16 text-center">Photo</th>
                <th className="py-3 px-4">NIS</th>
                <th className="py-3 px-4">Full Name</th>
                <th className="py-3 px-4">Gender</th>
                <th className="py-3 px-4">Class</th>
                <th className="py-3 px-4">Academic Year</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30 text-body-sm">
              {/* Row 1 */}
              <tr className="hover:bg-surface-container-lowest transition-colors group">
                <td className="py-3 px-4 flex justify-center">
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-surface-container flex items-center justify-center text-on-surface-variant font-bold text-xs">
                    AF
                  </div>
                </td>
                <td className="py-3 px-4 font-medium text-on-surface">10123001</td>
                <td className="py-3 px-4 font-semibold">Ahmad Fauzi</td>
                <td className="py-3 px-4 text-on-surface-variant">Male</td>
                <td className="py-3 px-4">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-surface-container-high text-on-surface">7A</span>
                </td>
                <td className="py-3 px-4 text-on-surface-variant">2023/2024</td>
                <td className="py-3 px-4">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#047857]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#059669]"></span> Active
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-primary-container/10 rounded transition-colors cursor-pointer" title="Detail">
                      <span className="material-symbols-outlined text-[20px]">visibility</span>
                    </button>
                    <button className="p-1.5 text-on-surface-variant hover:text-tertiary-container hover:bg-tertiary-container/10 rounded transition-colors cursor-pointer" title="Edit">
                      <span className="material-symbols-outlined text-[20px]">edit</span>
                    </button>
                    <button className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error-container/50 rounded transition-colors cursor-pointer" title="Delete">
                      <span className="material-symbols-outlined text-[20px]">delete</span>
                    </button>
                  </div>
                </td>
              </tr>
              {/* Row 2 */}
              <tr className="hover:bg-surface-container-lowest transition-colors group bg-white">
                <td className="py-3 px-4 flex justify-center">
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-surface-container flex items-center justify-center text-on-surface-variant font-bold text-xs">
                    SN
                  </div>
                </td>
                <td className="py-3 px-4 font-medium text-on-surface">10123002</td>
                <td className="py-3 px-4 font-semibold">Siti Nurhaliza</td>
                <td className="py-3 px-4 text-on-surface-variant">Female</td>
                <td className="py-3 px-4">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-surface-container-high text-on-surface">7A</span>
                </td>
                <td className="py-3 px-4 text-on-surface-variant">2023/2024</td>
                <td className="py-3 px-4">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#047857]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#059669]"></span> Active
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-primary-container/10 rounded transition-colors cursor-pointer" title="Detail">
                      <span className="material-symbols-outlined text-[20px]">visibility</span>
                    </button>
                    <button className="p-1.5 text-on-surface-variant hover:text-tertiary-container hover:bg-tertiary-container/10 rounded transition-colors cursor-pointer" title="Edit">
                      <span className="material-symbols-outlined text-[20px]">edit</span>
                    </button>
                    <button className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error-container/50 rounded transition-colors cursor-pointer" title="Delete">
                      <span className="material-symbols-outlined text-[20px]">delete</span>
                    </button>
                  </div>
                </td>
              </tr>
              {/* Row 3 (Inactive) */}
              <tr className="hover:bg-surface-container-lowest transition-colors group">
                <td className="py-3 px-4 flex justify-center">
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-surface-container flex items-center justify-center text-on-surface-variant font-bold text-xs opacity-70">
                    BS
                  </div>
                </td>
                <td className="py-3 px-4 font-medium text-on-surface-variant">10123045</td>
                <td className="py-3 px-4 text-on-surface-variant font-semibold">Budi Santoso</td>
                <td className="py-3 px-4 text-on-surface-variant">Male</td>
                <td className="py-3 px-4">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-surface-container-high text-on-surface-variant">8B</span>
                </td>
                <td className="py-3 px-4 text-on-surface-variant">2023/2024</td>
                <td className="py-3 px-4">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold bg-surface-variant text-on-surface-variant">
                    <span className="w-1.5 h-1.5 rounded-full bg-outline"></span> Inactive
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-primary-container/10 rounded transition-colors cursor-pointer" title="Detail">
                      <span className="material-symbols-outlined text-[20px]">visibility</span>
                    </button>
                    <button className="p-1.5 text-on-surface-variant hover:text-tertiary-container hover:bg-tertiary-container/10 rounded transition-colors cursor-pointer" title="Edit">
                      <span className="material-symbols-outlined text-[20px]">edit</span>
                    </button>
                    <button className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error-container/50 rounded transition-colors cursor-pointer" title="Delete">
                      <span className="material-symbols-outlined text-[20px]">delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-outline-variant/30 flex items-center justify-between bg-white">
          <span className="text-body-sm text-on-surface-variant">Showing 1 to 10 of 245 entries</span>
          <div className="flex gap-1">
            <button className="p-1 rounded text-on-surface-variant hover:bg-surface-container disabled:opacity-50 cursor-pointer" disabled>
              <span className="material-symbols-outlined text-sm">chevron_left</span>
            </button>
            <button className="px-3 py-1 rounded bg-primary/10 text-primary text-sm font-medium cursor-pointer">1</button>
            <button className="px-3 py-1 rounded text-on-surface-variant hover:bg-surface-container text-sm cursor-pointer">2</button>
            <button className="px-3 py-1 rounded text-on-surface-variant hover:bg-surface-container text-sm cursor-pointer">3</button>
            <span className="px-2 py-1 text-on-surface-variant">...</span>
            <button className="px-3 py-1 rounded text-on-surface-variant hover:bg-surface-container text-sm cursor-pointer">25</button>
            <button className="p-1 rounded text-on-surface-variant hover:bg-surface-container cursor-pointer">
              <span className="material-symbols-outlined text-sm">chevron_right</span>
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
