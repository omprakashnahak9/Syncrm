"use client";

export function GeneralSettingsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="bg-white border-2 border-[#111111] rounded-2xl p-6 shadow-[4px_4px_0px_0px_#111111] transform rotate-1">
        <h1 className="text-2xl md:text-3xl font-bold text-[#111111]">General Settings</h1>
        <p className="text-gray-600 font-medium mt-1">Configure your application preferences</p>
      </div>

      <div className="bg-white border-2 border-[#111111] rounded-2xl shadow-[4px_4px_0px_0px_#111111] transform -rotate-1">
        <div className="p-8">
          <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
            <div className="w-20 h-20 bg-gradient-to-r from-[#E9D5FF] to-[#C084FC] border-2 border-[#111111] rounded-2xl flex items-center justify-center shadow-[3px_3px_0px_0px_#111111] mb-6 transform -rotate-3">
              <span className="text-3xl">⚙️</span>
            </div>
            <h3 className="text-2xl font-bold text-[#111111] mb-4">General Settings</h3>
            <p className="text-gray-600 font-medium max-w-md text-lg leading-relaxed">
              Configure your application general settings. Manage account details,
              preferences, and notifications.
            </p>
            <div className="mt-8 bg-gradient-to-r from-[#FEF08A] to-[#FDE047] border-2 border-[#111111] rounded-xl p-4 shadow-[2px_2px_0px_0px_#111111] transform rotate-1">
              <p className="text-[#111111] font-bold text-sm">🚧 Coming Soon!</p>
              <p className="text-gray-700 font-medium text-xs mt-1">Settings panel is under development</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
