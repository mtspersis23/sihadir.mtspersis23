import { DashboardLayout } from "../components/dashboard-layout";

export default function ClassesPage() {
  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-headline-xl font-headline-xl text-on-background font-bold">Class Management</h2>
          <p className="text-body-md font-body-md text-on-surface-variant mt-1">Manage academic classes, homeroom teachers, and student rosters.</p>
        </div>
        <button className="flex items-center gap-2 bg-primary text-on-primary px-4 py-2 rounded-lg text-label-md font-label-md hover:bg-surface-tint hover:shadow-level-1 transition-all cursor-pointer font-bold">
          <span className="material-symbols-outlined text-[18px]">add</span>
          Add Class
        </button>
      </div>

      {/* Bento Grid of Classes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Class Card 1 */}
        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-level-1 border border-outline-variant hover:-translate-y-[2px] hover:shadow-level-2 transition-all duration-300 flex flex-col group">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-headline-md font-headline-md text-on-surface font-bold">VII - A</h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="px-2 py-0.5 rounded-full bg-surface-variant text-on-surface-variant text-label-sm font-label-sm">Grade 7</span>
                <span className="text-label-sm font-label-sm text-outline">Parallel A</span>
              </div>
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container-high rounded-md transition-colors cursor-pointer" title="Edit">
                <span className="material-symbols-outlined text-[18px]">edit</span>
              </button>
              <button className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error-container rounded-md transition-colors cursor-pointer" title="Delete">
                <span className="material-symbols-outlined text-[18px]">delete</span>
              </button>
            </div>
          </div>
          <div className="space-y-3 flex-1 mb-6">
            <div className="flex items-center gap-3 text-body-sm font-body-sm">
              <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-on-secondary-container text-[16px]">person</span>
              </div>
              <div>
                <p className="text-label-sm font-label-sm text-on-surface-variant">Homeroom Teacher</p>
                <p className="text-on-surface font-medium">Ahmad Hidayat, S.Pd.</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-body-sm font-body-sm">
              <div className="w-8 h-8 rounded-full bg-primary-container/20 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-primary text-[16px]">groups</span>
              </div>
              <div>
                <p className="text-label-sm font-label-sm text-on-surface-variant">Students</p>
                <p className="text-on-surface font-medium">32 Enrolled</p>
              </div>
            </div>
          </div>
          <button className="w-full py-2 border border-outline-variant text-on-surface-variant rounded-lg text-label-md font-label-md hover:bg-surface-container-low transition-colors flex justify-center items-center gap-2 cursor-pointer">
            <span className="material-symbols-outlined text-[18px]">visibility</span>
            View Students
          </button>
        </div>

        {/* Class Card 2 */}
        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-level-1 border border-outline-variant hover:-translate-y-[2px] hover:shadow-level-2 transition-all duration-300 flex flex-col group">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-headline-md font-headline-md text-on-surface font-bold">VII - B</h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="px-2 py-0.5 rounded-full bg-surface-variant text-on-surface-variant text-label-sm font-label-sm">Grade 7</span>
                <span className="text-label-sm font-label-sm text-outline">Parallel B</span>
              </div>
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container-high rounded-md transition-colors cursor-pointer" title="Edit">
                <span className="material-symbols-outlined text-[18px]">edit</span>
              </button>
              <button className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error-container rounded-md transition-colors cursor-pointer" title="Delete">
                <span className="material-symbols-outlined text-[18px]">delete</span>
              </button>
            </div>
          </div>
          <div className="space-y-3 flex-1 mb-6">
            <div className="flex items-center gap-3 text-body-sm font-body-sm">
              <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-on-secondary-container text-[16px]">person</span>
              </div>
              <div>
                <p className="text-label-sm font-label-sm text-on-surface-variant">Homeroom Teacher</p>
                <p className="text-on-surface font-medium">Siti Aminah, M.Pd.</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-body-sm font-body-sm">
              <div className="w-8 h-8 rounded-full bg-primary-container/20 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-primary text-[16px]">groups</span>
              </div>
              <div>
                <p className="text-label-sm font-label-sm text-on-surface-variant">Students</p>
                <p className="text-on-surface font-medium">30 Enrolled</p>
              </div>
            </div>
          </div>
          <button className="w-full py-2 border border-outline-variant text-on-surface-variant rounded-lg text-label-md font-label-md hover:bg-surface-container-low transition-colors flex justify-center items-center gap-2 cursor-pointer">
            <span className="material-symbols-outlined text-[18px]">visibility</span>
            View Students
          </button>
        </div>

        {/* Class Card 3 */}
        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-level-1 border border-outline-variant hover:-translate-y-[2px] hover:shadow-level-2 transition-all duration-300 flex flex-col group">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-headline-md font-headline-md text-on-surface font-bold">VIII - A</h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="px-2 py-0.5 rounded-full bg-surface-variant text-on-surface-variant text-label-sm font-label-sm">Grade 8</span>
                <span className="text-label-sm font-label-sm text-outline">Parallel A</span>
              </div>
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container-high rounded-md transition-colors cursor-pointer" title="Edit">
                <span className="material-symbols-outlined text-[18px]">edit</span>
              </button>
              <button className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error-container rounded-md transition-colors cursor-pointer" title="Delete">
                <span className="material-symbols-outlined text-[18px]">delete</span>
              </button>
            </div>
          </div>
          <div className="space-y-3 flex-1 mb-6">
            <div className="flex items-center gap-3 text-body-sm font-body-sm">
              <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-on-secondary-container text-[16px]">person</span>
              </div>
              <div>
                <p className="text-label-sm font-label-sm text-on-surface-variant">Homeroom Teacher</p>
                <p className="text-on-surface font-medium">Budi Santoso, Lc.</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-body-sm font-body-sm">
              <div className="w-8 h-8 rounded-full bg-primary-container/20 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-primary text-[16px]">groups</span>
              </div>
              <div>
                <p className="text-label-sm font-label-sm text-on-surface-variant">Students</p>
                <p className="text-on-surface font-medium">35 Enrolled</p>
              </div>
            </div>
          </div>
          <button className="w-full py-2 border border-outline-variant text-on-surface-variant rounded-lg text-label-md font-label-md hover:bg-surface-container-low transition-colors flex justify-center items-center gap-2 cursor-pointer">
            <span className="material-symbols-outlined text-[18px]">visibility</span>
            View Students
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
