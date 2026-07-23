import { DashboardLayout } from "../components/dashboard-layout";

export default function ReportsPage() {
  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h2 className="text-headline-md font-headline-md text-on-surface font-bold">Attendance Reports</h2>
          <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">Generate and analyze attendance data across the institution.</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 bg-surface border border-outline-variant rounded-lg text-label-md font-label-md text-on-surface hover:bg-surface-container-low transition-colors shadow-soft cursor-pointer">
            <span className="material-symbols-outlined text-[18px]">download</span>
            Export Excel
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg text-label-md font-label-md hover:bg-surface-tint transition-colors shadow-soft focus:ring-2 focus:ring-primary focus:ring-offset-2 cursor-pointer font-bold">
            <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
            Export PDF
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-surface p-4 rounded-xl shadow-soft mb-6 border border-outline-variant/50">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div>
            <label className="block text-label-sm font-label-sm text-on-surface-variant mb-1 uppercase tracking-wider">Date Range</label>
            <select className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-body-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none cursor-pointer">
              <option>This Month</option>
              <option>Last Month</option>
              <option>This Semester</option>
              <option>Custom Range</option>
            </select>
          </div>
          <div>
            <label className="block text-label-sm font-label-sm text-on-surface-variant mb-1 uppercase tracking-wider">Academic Year</label>
            <select className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-body-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none cursor-pointer">
              <option>2023/2024</option>
              <option>2022/2023</option>
            </select>
          </div>
          <div>
            <label className="block text-label-sm font-label-sm text-on-surface-variant mb-1 uppercase tracking-wider">Type</label>
            <select className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-body-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none cursor-pointer">
              <option>Student</option>
              <option>Teacher</option>
            </select>
          </div>
          <div>
            <label className="block text-label-sm font-label-sm text-on-surface-variant mb-1 uppercase tracking-wider">Class</label>
            <select className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-body-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none cursor-pointer">
              <option>All Classes</option>
              <option>Class 7A</option>
              <option>Class 8B</option>
            </select>
          </div>
          <div className="lg:col-span-2 flex items-end">
            <button className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-secondary-container text-on-secondary-container rounded-lg text-label-md font-label-md hover:opacity-90 transition-opacity cursor-pointer">
              <span className="material-symbols-outlined text-[18px]">filter_list</span>
              Apply Filters
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Present */}
        <div className="bg-surface p-5 rounded-xl border border-outline-variant/50 shadow-soft relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
          <div className="flex justify-between items-start mb-2">
            <p className="text-label-md font-label-md text-on-surface-variant">Present</p>
            <div className="w-8 h-8 rounded-full bg-primary-container/20 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[20px]">check_circle</span>
            </div>
          </div>
          <h3 className="text-headline-lg font-headline-lg text-on-surface font-bold">4,250</h3>
          <p className="text-label-sm font-label-sm text-primary mt-2 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">arrow_upward</span> 2.4% vs last month
          </p>
        </div>
        {/* Sick */}
        <div className="bg-surface p-5 rounded-xl border border-outline-variant/50 shadow-soft relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
          <div className="flex justify-between items-start mb-2">
            <p className="text-label-md font-label-md text-on-surface-variant">Sick</p>
            <div className="w-8 h-8 rounded-full bg-tertiary-fixed-dim/20 flex items-center justify-center text-tertiary">
              <span className="material-symbols-outlined text-[20px]">medical_services</span>
            </div>
          </div>
          <h3 className="text-headline-lg font-headline-lg text-on-surface font-bold">124</h3>
          <p className="text-label-sm font-label-sm text-tertiary mt-2 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">arrow_upward</span> 0.5% vs last month
          </p>
        </div>
        {/* Permission */}
        <div className="bg-surface p-5 rounded-xl border border-outline-variant/50 shadow-soft relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
          <div className="flex justify-between items-start mb-2">
            <p className="text-label-md font-label-md text-on-surface-variant">Permission</p>
            <div className="w-8 h-8 rounded-full bg-surface-variant flex items-center justify-center text-on-surface-variant">
              <span className="material-symbols-outlined text-[20px]">assignment</span>
            </div>
          </div>
          <h3 className="text-headline-lg font-headline-lg text-on-surface font-bold">86</h3>
          <p className="text-label-sm font-label-sm text-outline mt-2 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">arrow_downward</span> 1.2% vs last month
          </p>
        </div>
        {/* Absent */}
        <div className="bg-surface p-5 rounded-xl border border-outline-variant/50 shadow-soft relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
          <div className="flex justify-between items-start mb-2">
            <p className="text-label-md font-label-md text-on-surface-variant">Absent</p>
            <div className="w-8 h-8 rounded-full bg-error-container/50 flex items-center justify-center text-error">
              <span className="material-symbols-outlined text-[20px]">cancel</span>
            </div>
          </div>
          <h3 className="text-headline-lg font-headline-lg text-on-surface font-bold">42</h3>
          <p className="text-label-sm font-label-sm text-error mt-2 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">arrow_upward</span> 0.8% vs last month
          </p>
        </div>
      </div>

      {/* Main Content Area: Chart and Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Area (Mockup) */}
        <div className="lg:col-span-2 bg-surface p-5 rounded-xl border border-outline-variant/50 shadow-soft flex flex-col min-h-[350px]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-label-md font-label-md text-on-surface font-semibold">Attendance Trend (Current Month)</h3>
            <button className="p-1.5 rounded-md hover:bg-surface-container text-on-surface-variant transition-colors cursor-pointer">
              <span className="material-symbols-outlined text-[20px]">more_vert</span>
            </button>
          </div>
          <div className="flex-1 flex items-end justify-between gap-2 pt-8 pb-2 relative">
            {/* Y */}
            <div className="absolute left-0 top-0 bottom-6 flex flex-col justify-between text-[10px] text-outline font-medium">
              <span>100%</span>
              <span>75%</span>
              <span>50%</span>
              <span>25%</span>
              <span>0%</span>
            </div>
            {/* Horizontal lines */}
            <div className="absolute left-8 right-0 top-0 bottom-6 flex flex-col justify-between pointer-events-none">
              <div className="border-b border-outline-variant/20 w-full h-0"></div>
              <div className="border-b border-outline-variant/20 w-full h-0"></div>
              <div className="border-b border-outline-variant/20 w-full h-0"></div>
              <div className="border-b border-outline-variant/20 w-full h-0"></div>
              <div className="border-b border-outline-variant/40 w-full h-0"></div>
            </div>
            {/* Bar Chart Mockup (Days 1-10) */}
            <div className="w-full flex justify-around items-end h-full pl-8 z-10">
              <div className="w-8 group relative flex justify-center">
                <div className="w-full bg-primary rounded-t-sm h-[95%] opacity-90 group-hover:opacity-100 transition-opacity cursor-pointer"></div>
                <span className="absolute -bottom-6 text-[10px] text-outline font-medium">1</span>
              </div>
              <div className="w-8 group relative flex justify-center">
                <div className="w-full bg-primary rounded-t-sm h-[98%] opacity-90 group-hover:opacity-100 transition-opacity cursor-pointer"></div>
                <span className="absolute -bottom-6 text-[10px] text-outline font-medium">2</span>
              </div>
              <div className="w-8 group relative flex justify-center">
                <div className="w-full bg-primary rounded-t-sm h-[92%] opacity-90 group-hover:opacity-100 transition-opacity cursor-pointer"></div>
                <span className="absolute -bottom-6 text-[10px] text-outline font-medium">3</span>
              </div>
              <div className="w-8 group relative flex justify-center flex-col justify-end">
                <div className="w-full bg-error rounded-t-sm h-[5%] mb-[1px]"></div>
                <div className="w-full bg-tertiary rounded-t-sm h-[10%] mb-[1px]"></div>
                <div className="w-full bg-primary rounded-t-sm h-[70%] opacity-90 group-hover:opacity-100 transition-opacity cursor-pointer"></div>
                <span className="absolute -bottom-6 text-[10px] text-outline font-medium">4</span>
              </div>
              <div className="w-8 group relative flex justify-center">
                <div className="w-full bg-primary rounded-t-sm h-[96%] opacity-90 group-hover:opacity-100 transition-opacity cursor-pointer"></div>
                <span className="absolute -bottom-6 text-[10px] text-outline font-medium">5</span>
              </div>
              <div className="w-8 group relative flex justify-center flex-col justify-end">
                <div className="w-full bg-surface-variant rounded-t-sm h-[15%] mb-[1px]"></div>
                <div className="w-full bg-primary rounded-t-sm h-[80%] opacity-90 group-hover:opacity-100 transition-opacity cursor-pointer"></div>
                <span className="absolute -bottom-6 text-[10px] text-outline font-medium">8</span>
              </div>
              <div className="w-8 group relative flex justify-center">
                <div className="w-full bg-primary rounded-t-sm h-[99%] opacity-90 group-hover:opacity-100 transition-opacity cursor-pointer"></div>
                <span className="absolute -bottom-6 text-[10px] text-outline font-medium">9</span>
              </div>
            </div>
          </div>
          <div className="flex justify-center gap-4 mt-6">
            <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-primary"></span><span className="text-[11px] text-on-surface-variant">Present</span></div>
            <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-tertiary"></span><span className="text-[11px] text-on-surface-variant">Sick</span></div>
            <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-surface-variant border border-outline-variant"></span><span className="text-[11px] text-on-surface-variant">Permission</span></div>
            <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-error"></span><span className="text-[11px] text-on-surface-variant">Absent</span></div>
          </div>
        </div>

        {/* Summary List */}
        <div className="bg-surface p-0 rounded-xl border border-outline-variant/50 shadow-soft overflow-hidden flex flex-col">
          <div className="p-4 border-b border-outline-variant/50 flex justify-between items-center bg-surface-container-lowest">
            <h3 className="text-label-md font-label-md text-on-surface font-semibold">Low Attendance Alert</h3>
            <span className="text-[11px] font-medium px-2 py-0.5 bg-error-container text-error rounded-full">Action Needed</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            <ul className="divide-y divide-outline-variant/30">
              <li className="p-4 hover:bg-surface-container-lowest transition-colors cursor-pointer flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container font-semibold text-xs">AH</div>
                  <div>
                    <p className="text-body-sm font-medium text-on-surface">Ahmad Hidayat</p>
                    <p className="text-[11px] text-outline">Class 8B • NIS: 10293</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-body-sm font-bold text-error">72%</p>
                  <p className="text-[10px] text-outline">Below 80% min</p>
                </div>
              </li>
              <li className="p-4 hover:bg-surface-container-lowest transition-colors cursor-pointer flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container font-semibold text-xs">SM</div>
                  <div>
                    <p className="text-body-sm font-medium text-on-surface">Siti Maryam</p>
                    <p className="text-[11px] text-outline">Class 9A • NIS: 10182</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-body-sm font-bold text-error">75%</p>
                  <p className="text-[10px] text-outline">Below 80% min</p>
                </div>
              </li>
              <li className="p-4 hover:bg-surface-container-lowest transition-colors cursor-pointer flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container font-semibold text-xs">RF</div>
                  <div>
                    <p className="text-body-sm font-medium text-on-surface">Rizky Fauzi</p>
                    <p className="text-[11px] text-outline">Class 7C • NIS: 10455</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-body-sm font-bold text-tertiary">78%</p>
                  <p className="text-[10px] text-outline">Warning zone</p>
                </div>
              </li>
            </ul>
          </div>
          <div className="p-3 border-t border-outline-variant/50 text-center">
            <button className="text-label-sm font-label-sm text-primary hover:underline cursor-pointer">View All Alerts</button>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="mt-6 bg-surface rounded-xl border border-outline-variant/50 shadow-soft overflow-hidden">
        <div className="px-5 py-4 border-b border-outline-variant/50 flex justify-between items-center bg-surface-container-lowest">
          <h3 className="text-label-md font-label-md text-on-surface font-semibold">Detailed Attendance Record</h3>
          <div className="flex gap-2">
            <button className="p-1.5 rounded-md border border-outline-variant hover:bg-surface-container text-on-surface-variant transition-colors flex items-center cursor-pointer">
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>
            <button className="p-1.5 rounded-md border border-outline-variant hover:bg-surface-container text-on-surface-variant transition-colors flex items-center cursor-pointer">
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant/50">
                <th className="px-5 py-3 text-[11px] font-semibold text-outline uppercase tracking-wider w-10">#</th>
                <th className="px-5 py-3 text-[11px] font-semibold text-outline uppercase tracking-wider">Date</th>
                <th className="px-5 py-3 text-[11px] font-semibold text-outline uppercase tracking-wider">Name / Entity</th>
                <th className="px-5 py-3 text-[11px] font-semibold text-outline uppercase tracking-wider">Class/Role</th>
                <th className="px-5 py-3 text-[11px] font-semibold text-outline uppercase tracking-wider">Status</th>
                <th className="px-5 py-3 text-[11px] font-semibold text-outline uppercase tracking-wider">Notes</th>
                <th className="px-5 py-3 text-[11px] font-semibold text-outline uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30 text-body-sm">
              <tr className="hover:bg-surface-container-lowest transition-colors">
                <td className="px-5 py-3 text-outline">1</td>
                <td className="px-5 py-3 text-on-surface">Oct 24, 2023</td>
                <td className="px-5 py-3 font-medium text-on-surface">Budi Santoso</td>
                <td className="px-5 py-3 text-on-surface-variant">Class 8A</td>
                <td className="px-5 py-3">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-primary-container/20 text-primary">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Present
                  </span>
                </td>
                <td className="px-5 py-3 text-on-surface-variant text-[12px] truncate max-w-[150px]">-</td>
                <td className="px-5 py-3 text-right">
                  <button className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"><span className="material-symbols-outlined text-[18px]">edit</span></button>
                </td>
              </tr>
              <tr className="hover:bg-surface-container-lowest transition-colors">
                <td className="px-5 py-3 text-outline">2</td>
                <td className="px-5 py-3 text-on-surface">Oct 24, 2023</td>
                <td className="px-5 py-3 font-medium text-on-surface">Citra Kirana</td>
                <td className="px-5 py-3 text-on-surface-variant">Class 8A</td>
                <td className="px-5 py-3">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-tertiary-fixed-dim/20 text-tertiary">
                    <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span> Sick
                  </span>
                </td>
                <td className="px-5 py-3 text-on-surface-variant text-[12px] truncate max-w-[150px]">Medical certificate attached</td>
                <td className="px-5 py-3 text-right">
                  <button className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"><span className="material-symbols-outlined text-[18px]">edit</span></button>
                </td>
              </tr>
              <tr className="hover:bg-surface-container-lowest transition-colors">
                <td className="px-5 py-3 text-outline">3</td>
                <td className="px-5 py-3 text-on-surface">Oct 24, 2023</td>
                <td className="px-5 py-3 font-medium text-on-surface">Mr. Supriyadi</td>
                <td className="px-5 py-3 text-on-surface-variant">Teacher (Math)</td>
                <td className="px-5 py-3">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-surface-variant text-on-surface-variant border border-outline-variant">
                    <span className="w-1.5 h-1.5 rounded-full bg-outline"></span> Permission
                  </span>
                </td>
                <td className="px-5 py-3 text-on-surface-variant text-[12px] truncate max-w-[150px]">Attending seminar</td>
                <td className="px-5 py-3 text-right">
                  <button className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"><span className="material-symbols-outlined text-[18px]">edit</span></button>
                </td>
              </tr>
              <tr className="hover:bg-surface-container-lowest transition-colors">
                <td className="px-5 py-3 text-outline">4</td>
                <td className="px-5 py-3 text-on-surface">Oct 24, 2023</td>
                <td className="px-5 py-3 font-medium text-on-surface">Doni Pratama</td>
                <td className="px-5 py-3 text-on-surface-variant">Class 9B</td>
                <td className="px-5 py-3">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-error-container/50 text-error">
                    <span className="w-1.5 h-1.5 rounded-full bg-error"></span> Absent
                  </span>
                </td>
                <td className="px-5 py-3 text-on-surface-variant text-[12px] truncate max-w-[150px]">Unexcused</td>
                <td className="px-5 py-3 text-right">
                  <button className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"><span className="material-symbols-outlined text-[18px]">edit</span></button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
