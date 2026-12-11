"use client"

import { useRouter } from "next/navigation";
import { useState } from "react";

import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const upcomingExams = [
    {
        id: "jee-mock-01",
        title: "All-India Mock Test 01 (PCM)",
        date: "12 Dec 2026, 10:00 AM",
        duration: "180 mins",
        marks: 300,
        status: "live" as const,
    },
    {
        id: "gate-cs-04",
        title: "Computer Science Full Syllabus Test 04",
        date: "15 Dec 2026, 02:00 PM",
        duration: "180 mins",
        marks: 100,
        status: "upcoming" as const,
    },
];

const pastResults = [
    {
        id: "jee-mock-00",
        title: "Diagnostic Baseline Test",
        date: "02 Dec 2026",
        score: "214 / 300",
        accuracy: "84%",
    },
];

export default function StudentDashboard() {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-xl font-bold text-slate-900">Student Dashboard</h1>
                <p className="text-xs text-slate-600">Overview of scheduled examinations and recent performance</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="border border-slate-300 bg-white p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Exams Completed</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">12</p>
                </div>
                <div className="border border-slate-300 bg-white p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Average Accuracy</p>
                    <p className="mt-2 text-2xl font-bold text-emerald-700">81.5%</p>
                </div>
                <div className="border border-slate-300 bg-white p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Upcoming Tests</p>
                    <p className="mt-2 text-2xl font-bold text-blue-700">2</p>
                </div>
            </div>
            <section className="space-y-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">Scheduled Examinations</h2>
                <div className="border border-slate-300 bg-white">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-300 bg-slate-100 text-xs font-semibold uppercase text-slate-600">
                            <tr>
                                <th className="px-4 py-3">Exam Title</th>
                                <th className="px-4 py-3">Schedule</th>
                                <th className="px-4 py-3">Duration</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {upcomingExams.map((exam) => (
                                <tr key={exam.id}>
                                    <td className="px-4 py-3 font-medium text-slate-900">{exam.title}</td>
                                    <td className="px-4 py-3 text-slate-600">{exam.date}</td>
                                    <td className="px-4 py-3 text-slate-600">{exam.duration}</td>
                                    <td className="px-4 py-3">
                                        <Badge variant={exam.status === "live" ? "success" : "info"}>
                                            {exam.status === "live" ? "Live Now" : "Upcoming"}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <Link href={`/exams/${exam.id}/instructions`}>
                                            <Button size="sm" variant={exam.status === "live" ? "primary" : "secondary"}>
                                                {exam.status === "live" ? "Start Exam" : "View Details"}
                                            </Button>
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
            <section className="space-y-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">Recent Scorecards</h2>
                <div className="border border-slate-300 bg-white">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-300 bg-slate-100 text-xs font-semibold uppercase text-slate-600">
                            <tr>
                                <th className="px-4 py-3">Exam Title</th>
                                <th className="px-4 py-3">Attempted On</th>
                                <th className="px-4 py-3">Score</th>
                                <th className="px-4 py-3">Accuracy</th>
                                <th className="px-4 py-3 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {pastResults.map((res) => (
                                <tr key={res.id}>
                                    <td className="px-4 py-3 font-medium text-slate-900">{res.title}</td>
                                    <td className="px-4 py-3 text-slate-600">{res.date}</td>
                                    <td className="px-4 py-3 font-bold text-slate-900">{res.score}</td>
                                    <td className="px-4 py-3 text-emerald-700">{res.accuracy}</td>
                                    <td className="px-4 py-3 text-right">
                                        <Link href={`/exams/${res.id}/result`}>
                                            <Button size="sm" variant="ghost">
                                                View Report
                                            </Button>
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>

    );
}