import { DashboardLayout } from "../../components/dashboard-layout";
import { getAcademicCyclesAction } from "@/src/modules/academic-year/actions/academic-year.action";
import { AcademicYearClient } from "@/src/modules/academic-year/components/academic-year-client";

export default async function AcademicYearPage() {
  const res = await getAcademicCyclesAction();
  const cycles = res.success && res.data ? res.data : [];

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <AcademicYearClient initialCycles={cycles} />
      </div>
    </DashboardLayout>
  );
}
