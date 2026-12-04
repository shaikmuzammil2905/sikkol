import { UserCheck, Phone, Mail, MapPin } from "lucide-react";
import { getGrievanceDetails } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default function GrievanceOfficerPage() {
  const grievance = getGrievanceDetails();

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 py-6">
      <div className="bg-white rounded-xl border border-gray-200 p-5 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
          <div className="w-12 h-12 rounded-xl bg-[#006B35] text-[#FFD000] flex items-center justify-center shrink-0">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#006B35]">Grievance Officer</h1>
            <p className="text-xs sm:text-sm text-gray-600">
              Official Grievance Redressal Contact Information
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F7F9F7] p-5 rounded-xl border border-gray-200">
          <div>
            <div className="text-xs font-bold uppercase text-gray-500">Officer Name</div>
            <div className="text-base font-bold text-[#111111] mt-1">
              {grievance.officer_name || "Pending Confirmation"}
            </div>
          </div>
          <div>
            <div className="text-xs font-bold uppercase text-gray-500">Designation</div>
            <div className="text-base font-semibold text-[#111111] mt-1">
              {grievance.designation || "Grievance Officer"}
            </div>
          </div>
          <div>
            <div className="text-xs font-bold uppercase text-gray-500">Contact Number</div>
            <a
              href={`tel:${grievance.phone}`}
              className="text-base font-bold text-[#006B35] mt-1 inline-flex items-center gap-1.5"
            >
              <Phone className="w-4 h-4" /> {grievance.phone}
            </a>
          </div>
          <div>
            <div className="text-xs font-bold uppercase text-gray-500">Email</div>
            <a
              href={`mailto:${grievance.email}`}
              className="text-base font-semibold text-[#006B35] mt-1 inline-flex items-center gap-1.5 break-all"
            >
              <Mail className="w-4 h-4" /> {grievance.email}
            </a>
          </div>
          {grievance.address && (
            <div className="sm:col-span-2">
              <div className="text-xs font-bold uppercase text-gray-500">Office Address</div>
              <div className="text-sm text-gray-700 mt-1 inline-flex items-start gap-1.5">
                <MapPin className="w-4 h-4 text-[#006B35] shrink-0 mt-0.5" />
                {grievance.address}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
