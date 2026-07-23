import { DashboardLayout } from "../components/dashboard-layout";

export default function AttendancePage() {
  return (
    <DashboardLayout>
      <div className="flex items-center text-headline-sm font-headline-sm text-on-surface font-semibold mb-6">
        Record Student Attendance
      </div>

      <div className="space-y-6">
        {/* Filters Section */}
        <div className="bg-surface-container-lowest rounded-xl shadow-[0_1px_3px_0_rgba(0,0,0,0.05)] border border-outline-variant/50 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Date</label>
              <input className="w-full bg-surface text-body-sm border border-outline-variant rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-on-surface" type="date" defaultValue="2023-10-24" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Academic Year</label>
              <select className="w-full bg-surface text-body-sm border border-outline-variant rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-on-surface appearance-none cursor-pointer">
                <option>2023/2024</option>
                <option>2022/2023</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Semester</label>
              <select className="w-full bg-surface text-body-sm border border-outline-variant rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-on-surface appearance-none cursor-pointer">
                <option>Odd (Ganjil)</option>
                <option>Even (Genap)</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Teacher</label>
              <select className="w-full bg-surface text-body-sm border border-outline-variant rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-on-surface appearance-none cursor-pointer">
                <option>Ahmad Faisal, S.Pd</option>
                <option>Siti Nurhaliza, M.Pd</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Subject</label>
              <select className="w-full bg-surface text-body-sm border border-outline-variant rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-on-surface appearance-none cursor-pointer">
                <option>Mathematics</option>
                <option>Islamic Studies</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Class</label>
              <select className="w-full bg-surface text-body-sm border border-outline-variant rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-on-surface appearance-none cursor-pointer">
                <option>VII - A</option>
                <option>VII - B</option>
              </select>
            </div>
          </div>
        </div>

        {/* Attendance List */}
        <div className="bg-surface-container-lowest rounded-xl shadow-[0_1px_3px_0_rgba(0,0,0,0.05)] border border-outline-variant/50 overflow-hidden">
          <div className="px-6 py-4 border-b border-surface-container-high bg-surface-container-lowest flex justify-between items-center">
            <div>
              <h2 className="text-headline-md font-headline-md text-on-surface font-bold">Class VII - A</h2>
              <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">32 Students Enrolled</p>
            </div>
            <div className="flex gap-2">
              <button className="text-label-sm font-label-sm text-primary hover:bg-surface-container-low px-3 py-1.5 rounded-md transition-colors border border-primary/20 cursor-pointer">Mark All Present</button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low/50">
                  <th className="px-6 py-3 text-label-sm font-label-sm text-outline uppercase tracking-wider w-16">Photo</th>
                  <th className="px-6 py-3 text-label-sm font-label-sm text-outline uppercase tracking-wider w-32">NIS</th>
                  <th className="px-6 py-3 text-label-sm font-label-sm text-outline uppercase tracking-wider">Student Name</th>
                  <th className="px-6 py-3 text-label-sm font-label-sm text-outline uppercase tracking-wider text-center">Attendance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-high bg-surface-container-lowest">
                {/* Student Row 1 */}
                <tr className="hover:bg-surface transition-colors group">
                  <td className="px-6 py-3">
                    <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-primary font-bold border border-outline-variant/30 shadow-sm text-body-sm">
                      AS
                    </div>
                  </td>
                  <td className="px-6 py-3 text-body-sm font-body-sm font-medium text-on-surface-variant">2023001</td>
                  <td className="px-6 py-3 text-body-md font-body-md font-semibold text-on-surface">Agus Setiawan</td>
                  <td className="px-6 py-3">
                    <div className="flex justify-center gap-2">
                      <button className="w-10 h-10 md:w-24 md:h-10 rounded-lg flex items-center justify-center gap-2 transition-all bg-primary text-on-primary shadow-sm hover:shadow-md focus:ring-2 focus:ring-primary/40 focus:outline-none cursor-pointer">
                        <span className="material-symbols-outlined text-[20px]">check_circle</span>
                        <span className="hidden md:inline text-label-md font-label-md">Hadir</span>
                      </button>
                      <button className="w-10 h-10 md:w-24 md:h-10 rounded-lg flex items-center justify-center gap-2 transition-all bg-surface border border-outline-variant text-on-surface-variant hover:bg-tertiary-fixed-dim/20 hover:text-tertiary hover:border-tertiary/30 focus:outline-none cursor-pointer">
                        <span className="material-symbols-outlined text-[20px]">sick</span>
                        <span className="hidden md:inline text-label-md font-label-md">Sakit</span>
                      </button>
                      <button className="w-10 h-10 md:w-24 md:h-10 rounded-lg flex items-center justify-center gap-2 transition-all bg-surface border border-outline-variant text-on-surface-variant hover:bg-surface-variant hover:text-primary-fixed-variant hover:border-surface-variant/50 focus:outline-none cursor-pointer">
                        <span className="material-symbols-outlined text-[20px]">info</span>
                        <span className="hidden md:inline text-label-md font-label-md">Izin</span>
                      </button>
                      <button className="w-10 h-10 md:w-24 md:h-10 rounded-lg flex items-center justify-center gap-2 transition-all bg-surface border border-outline-variant text-on-surface-variant hover:bg-error-container hover:text-error hover:border-error/30 focus:outline-none cursor-pointer">
                        <span className="material-symbols-outlined text-[20px]">cancel</span>
                        <span className="hidden md:inline text-label-md font-label-md">Alpa</span>
                      </button>
                    </div>
                  </td>
                </tr>
                {/* Student Row 2 */}
                <tr className="hover:bg-surface transition-colors group">
                  <td className="px-6 py-3">
                    <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-primary font-bold border border-outline-variant/30 shadow-sm text-body-sm">
                      BS
                    </div>
                  </td>
                  <td className="px-6 py-3 text-body-sm font-body-sm font-medium text-on-surface-variant">2023002</td>
                  <td className="px-6 py-3 text-body-md font-body-md font-semibold text-on-surface">Budi Santoso</td>
                  <td className="px-6 py-3">
                    <div className="flex justify-center gap-2">
                      <button className="w-10 h-10 md:w-24 md:h-10 rounded-lg flex items-center justify-center gap-2 transition-all bg-surface border border-outline-variant text-on-surface-variant hover:bg-primary/10 hover:text-primary hover:border-primary/30 focus:outline-none cursor-pointer">
                        <span className="material-symbols-outlined text-[20px]">check_circle</span>
                        <span className="hidden md:inline text-label-md font-label-md">Hadir</span>
                      </button>
                      <button className="w-10 h-10 md:w-24 md:h-10 rounded-lg flex items-center justify-center gap-2 transition-all bg-tertiary-fixed-dim text-on-tertiary-fixed-variant shadow-sm hover:shadow-md focus:ring-2 focus:ring-tertiary/40 focus:outline-none cursor-pointer">
                        <span className="material-symbols-outlined text-[20px]">sick</span>
                        <span className="hidden md:inline text-label-md font-label-md">Sakit</span>
                      </button>
                      <button className="w-10 h-10 md:w-24 md:h-10 rounded-lg flex items-center justify-center gap-2 transition-all bg-surface border border-outline-variant text-on-surface-variant hover:bg-surface-variant hover:text-primary-fixed-variant hover:border-surface-variant/50 focus:outline-none cursor-pointer">
                        <span className="material-symbols-outlined text-[20px]">info</span>
                        <span className="hidden md:inline text-label-md font-label-md">Izin</span>
                      </button>
                      <button className="w-10 h-10 md:w-24 md:h-10 rounded-lg flex items-center justify-center gap-2 transition-all bg-surface border border-outline-variant text-on-surface-variant hover:bg-error-container hover:text-error hover:border-error/30 focus:outline-none cursor-pointer">
                        <span className="material-symbols-outlined text-[20px]">cancel</span>
                        <span className="hidden md:inline text-label-md font-label-md">Alpa</span>
                      </button>
                    </div>
                  </td>
                </tr>
                {/* Student Row 3 */}
                <tr className="hover:bg-surface transition-colors group">
                  <td className="px-6 py-3">
                    <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-primary font-bold border border-outline-variant/30 shadow-sm text-body-sm">
                      CL
                    </div>
                  </td>
                  <td className="px-6 py-3 text-body-sm font-body-sm font-medium text-on-surface-variant">2023003</td>
                  <td className="px-6 py-3 text-body-md font-body-md font-semibold text-on-surface">Citra Lestari</td>
                  <td className="px-6 py-3">
                    <div className="flex justify-center gap-2">
                      <button className="w-10 h-10 md:w-24 md:h-10 rounded-lg flex items-center justify-center gap-2 transition-all bg-primary text-on-primary shadow-sm hover:shadow-md focus:ring-2 focus:ring-primary/40 focus:outline-none cursor-pointer">
                        <span className="material-symbols-outlined text-[20px]">check_circle</span>
                        <span className="hidden md:inline text-label-md font-label-md">Hadir</span>
                      </button>
                      <button className="w-10 h-10 md:w-24 md:h-10 rounded-lg flex items-center justify-center gap-2 transition-all bg-surface border border-outline-variant text-on-surface-variant hover:bg-tertiary-fixed-dim/20 hover:text-tertiary hover:border-tertiary/30 focus:outline-none cursor-pointer">
                        <span className="material-symbols-outlined text-[20px]">sick</span>
                        <span className="hidden md:inline text-label-md font-label-md">Sakit</span>
                      </button>
                      <button className="w-10 h-10 md:w-24 md:h-10 rounded-lg flex items-center justify-center gap-2 transition-all bg-surface border border-outline-variant text-on-surface-variant hover:bg-surface-variant hover:text-primary-fixed-variant hover:border-surface-variant/50 focus:outline-none cursor-pointer">
                        <span className="material-symbols-outlined text-[20px]">info</span>
                        <span className="hidden md:inline text-label-md font-label-md">Izin</span>
                      </button>
                      <button className="w-10 h-10 md:w-24 md:h-10 rounded-lg flex items-center justify-center gap-2 transition-all bg-surface border border-outline-variant text-on-surface-variant hover:bg-error-container hover:text-error hover:border-error/30 focus:outline-none cursor-pointer">
                        <span className="material-symbols-outlined text-[20px]">cancel</span>
                        <span className="hidden md:inline text-label-md font-label-md">Alpa</span>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Footer */}
        <div className="flex justify-end gap-4 mt-8 pb-12">
          <button className="px-6 py-2.5 rounded-lg border border-outline-variant text-on-surface-variant font-label-md text-label-md hover:bg-surface-container transition-colors focus:ring-2 focus:ring-primary/40 cursor-pointer">
            Cancel
          </button>
          <button className="px-6 py-2.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md shadow-sm hover:shadow-md hover:bg-primary-container transition-all focus:ring-2 focus:ring-primary focus:ring-offset-2 flex items-center gap-2 cursor-pointer">
            <span className="material-symbols-outlined text-[20px]">save</span>
            Save Attendance
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
