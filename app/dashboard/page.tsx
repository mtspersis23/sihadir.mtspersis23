import { DashboardLayout } from "../components/dashboard-layout";

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-headline-lg font-headline-lg text-on-surface">Overview</h2>
            <p className="text-body-sm font-body-sm text-on-surface-variant">Welcome back to the SI AA Administrator Dashboard.</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <button className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-primary text-on-primary px-4 py-2 rounded-lg text-label-md font-label-md hover:bg-surface-tint transition-colors shadow-sm cursor-pointer">
              <span className="material-symbols-outlined text-[20px]">how_to_reg</span>
              Start Attendance
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {/* Stat Card 1 */}
          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant shadow-level-1 hover:-translate-y-0.5 transition-transform duration-200">
            <div className="flex justify-between items-start mb-2">
              <p className="text-label-sm font-label-sm text-on-surface-variant uppercase">Total Students</p>
              <div className="bg-secondary-container text-primary p-1 rounded-md">
                <span className="material-symbols-outlined text-[16px]">group</span>
              </div>
            </div>
            <h3 className="text-headline-xl font-headline-xl text-primary font-bold">1,248</h3>
          </div>
          {/* Stat Card 2 */}
          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant shadow-level-1 hover:-translate-y-0.5 transition-transform duration-200">
            <div className="flex justify-between items-start mb-2">
              <p className="text-label-sm font-label-sm text-on-surface-variant uppercase">Total Teachers</p>
              <div className="bg-secondary-container text-primary p-1 rounded-md">
                <span className="material-symbols-outlined text-[16px]">person_book</span>
              </div>
            </div>
            <h3 className="text-headline-xl font-headline-xl text-primary font-bold">86</h3>
          </div>
          {/* Stat Card 3 */}
          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant shadow-level-1 hover:-translate-y-0.5 transition-transform duration-200">
            <div className="flex justify-between items-start mb-2">
              <p className="text-label-sm font-label-sm text-on-surface-variant uppercase">Total Staff</p>
              <div className="bg-secondary-container text-primary p-1 rounded-md">
                <span className="material-symbols-outlined text-[16px]">badge</span>
              </div>
            </div>
            <h3 className="text-headline-xl font-headline-xl text-primary font-bold">24</h3>
          </div>
          {/* Stat Card 4 */}
          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant shadow-level-1 hover:-translate-y-0.5 transition-transform duration-200">
            <div className="flex justify-between items-start mb-2">
              <p className="text-label-sm font-label-sm text-on-surface-variant uppercase">Total Classes</p>
              <div className="bg-secondary-container text-primary p-1 rounded-md">
                <span className="material-symbols-outlined text-[16px]">school</span>
              </div>
            </div>
            <h3 className="text-headline-xl font-headline-xl text-primary font-bold">42</h3>
          </div>
          {/* Stat Card 5 */}
          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant shadow-level-1 hover:-translate-y-0.5 transition-transform duration-200 col-span-2 md:col-span-1 lg:col-span-1">
            <div className="flex justify-between items-start mb-2">
              <p className="text-label-sm font-label-sm text-on-surface-variant uppercase">Student Att. Today</p>
              <div className="bg-secondary-container text-primary p-1 rounded-md">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <h3 className="text-headline-xl font-headline-xl text-primary font-bold">95%</h3>
            </div>
          </div>
          {/* Stat Card 6 */}
          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant shadow-level-1 hover:-translate-y-0.5 transition-transform duration-200 col-span-2 md:col-span-1 lg:col-span-1">
            <div className="flex justify-between items-start mb-2">
              <p className="text-label-sm font-label-sm text-on-surface-variant uppercase">Teacher Att. Today</p>
              <div className="bg-secondary-container text-primary p-1 rounded-md">
                <span className="material-symbols-outlined text-[16px]">person_check</span>
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <h3 className="text-headline-xl font-headline-xl text-primary font-bold">98%</h3>
            </div>
          </div>
        </div>

        {/* Bento Grid Layout for Complex Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Charts Area (Spans 2 columns) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Chart 1 */}
            <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-level-1 h-80 flex flex-col">
              <h3 className="text-headline-md font-headline-md text-on-surface mb-4">Weekly Student Attendance Trend</h3>
              <div className="flex-1 bg-surface-container-low rounded-lg border border-outline-variant border-dashed flex items-center justify-center">
                <span className="text-on-surface-variant font-body-md text-body-md">Chart Placeholder (Line Graph)</span>
              </div>
            </div>

            {/* Recent Student Attendance Table */}
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-level-1 overflow-hidden">
              <div className="p-6 border-b border-outline-variant flex justify-between items-center">
                <h3 className="text-headline-md font-headline-md text-on-surface">Recent Student Attendance</h3>
                <button className="text-primary text-label-md font-label-md hover:underline cursor-pointer">View All</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low text-on-surface-variant text-[12px] font-[600] uppercase tracking-wider border-b border-outline-variant">
                      <th className="px-6 py-3 font-label-sm text-label-sm">Student Name</th>
                      <th className="px-6 py-3 font-label-sm text-label-sm">Class</th>
                      <th className="px-6 py-3 font-label-sm text-label-sm">Time</th>
                      <th className="px-6 py-3 font-label-sm text-label-sm">Status</th>
                    </tr>
                  </thead>
                  <tbody className="text-body-sm font-body-sm divide-y divide-outline-variant/50">
                    <tr className="hover:bg-surface-bright transition-colors">
                      <td className="px-6 py-4 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-primary font-bold">A</div>
                        <span className="font-medium">Ahmad Fauzi</span>
                      </td>
                      <td className="px-6 py-4 text-on-surface-variant">VII-A</td>
                      <td className="px-6 py-4 text-on-surface-variant">06:45 AM</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-primary-container/20 text-primary-container">Present</span>
                      </td>
                    </tr>
                    <tr className="hover:bg-surface-bright transition-colors">
                      <td className="px-6 py-4 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-primary font-bold">S</div>
                        <span className="font-medium">Siti Aminah</span>
                      </td>
                      <td className="px-6 py-4 text-on-surface-variant">VIII-B</td>
                      <td className="px-6 py-4 text-on-surface-variant">06:50 AM</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-primary-container/20 text-primary-container">Present</span>
                      </td>
                    </tr>
                    <tr className="hover:bg-surface-bright transition-colors">
                      <td className="px-6 py-4 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-primary font-bold">B</div>
                        <span className="font-medium">Budi Santoso</span>
                      </td>
                      <td className="px-6 py-4 text-on-surface-variant">IX-C</td>
                      <td className="px-6 py-4 text-on-surface-variant">-</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-error-container text-on-error-container">Absent</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Side Column (Spans 1 column) */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-level-1">
              <h3 className="text-headline-md font-headline-md text-on-surface mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                <button className="flex flex-col items-center justify-center p-4 rounded-lg bg-surface-container-low border border-outline-variant hover:border-primary hover:bg-surface-bright transition-all group cursor-pointer">
                  <span className="material-symbols-outlined text-primary mb-2 group-hover:scale-110 transition-transform">person_add</span>
                  <span className="text-label-sm font-label-sm text-center">Add Student</span>
                </button>
                <button className="flex flex-col items-center justify-center p-4 rounded-lg bg-surface-container-low border border-outline-variant hover:border-primary hover:bg-surface-bright transition-all group cursor-pointer">
                  <span className="material-symbols-outlined text-primary mb-2 group-hover:scale-110 transition-transform">how_to_reg</span>
                  <span className="text-label-sm font-label-sm text-center">Teacher Check-In</span>
                </button>
                <button className="flex flex-col items-center justify-center p-4 rounded-lg bg-surface-container-low border border-outline-variant hover:border-primary hover:bg-surface-bright transition-all group col-span-2 cursor-pointer">
                  <span className="material-symbols-outlined text-primary mb-2 group-hover:scale-110 transition-transform">summarize</span>
                  <span className="text-label-sm font-label-sm text-center">Generate Daily Report</span>
                </button>
              </div>
            </div>

            {/* Today's Schedule */}
            <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-level-1">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-headline-md font-headline-md text-on-surface">Today&apos;s Schedule</h3>
                <span className="text-label-sm font-label-sm text-on-surface-variant bg-surface-container-high px-2 py-1 rounded">Nov 14</span>
              </div>
              <div className="space-y-4">
                <div className="flex gap-4 p-3 rounded-lg hover:bg-surface-container-low transition-colors border-l-2 border-primary">
                  <div className="text-label-md font-label-md text-on-surface-variant w-16 shrink-0">07:00</div>
                  <div>
                    <p className="font-label-md text-label-md text-on-surface">Mathematics - VII A</p>
                    <p className="text-body-sm font-body-sm text-on-surface-variant">Ust. Abdul Gafur</p>
                  </div>
                </div>
                <div className="flex gap-4 p-3 rounded-lg hover:bg-surface-container-low transition-colors border-l-2 border-primary">
                  <div className="text-label-md font-label-md text-on-surface-variant w-16 shrink-0">08:30</div>
                  <div>
                    <p className="font-label-md text-label-md text-on-surface">Islamic History - VIII B</p>
                    <p className="text-body-sm font-body-sm text-on-surface-variant">Ust. Zulkarnain</p>
                  </div>
                </div>
                <div className="flex gap-4 p-3 rounded-lg hover:bg-surface-container-low transition-colors border-l-2 border-outline-variant">
                  <div className="text-label-md font-label-md text-on-surface-variant w-16 shrink-0">10:00</div>
                  <div>
                    <p className="font-label-md text-label-md text-on-surface text-on-surface-variant">Break Time</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
