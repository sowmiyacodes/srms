
import React from "react";
import { NavLink } from "react-router-dom";
import { UserRound, GraduationCap } from "lucide-react";
import { FileEdit } from "lucide-react";

export default function StudentNavigation() {
    const links = [
        {
            label: "My Profile",
            path: "/studentdashboard",
            icon: UserRound
        },
        {
            label: "Academics",
            path: "/studentdashboard/academics",
            icon: GraduationCap
        },
        {
    label: "Change Requests",
    path: "/studentdashboard/requests",
    icon: FileEdit
}
    ];

    return (
        <nav className="bg-white border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-5 flex gap-2">
                {links.map(({ label, path, icon: Icon }) => (
                    <NavLink
                        key={path}
                        to={path}
                        end={path === "/studentdashboard"}
                        className={({ isActive }) =>
                            `flex items-center gap-2 px-5 py-4 text-sm font-semibold border-b-2 transition-colors ${
                                isActive
                                    ? "border-brand-accent text-brand-primary"
                                    : "border-transparent text-slate-500 hover:text-brand-primary hover:border-slate-300"
                            }`
                        }
                    >
                        <Icon size={17} />
                        {label}
                    </NavLink>
                ))}
            </div>
        </nav>
    );
}
