import React from 'react'
import { ShieldAlert, Eye, MessageSquareWarning, LifeBuoy, Scale, Phone, Globe, ShieldCheck, HeartPulse } from 'lucide-react'
import Navbar from '../../Components/Navbar/Navbar'
import DownNav from '../../Components/DownNav/DownNav'

const CSAE = () => {
    const sections = [
        {
            id: 'zero-tolerance',
            title: 'Our Zero Tolerance Policy',
            icon: <ShieldAlert className="w-6 h-6 text-red-600" />,
            content: (
                <div className="space-y-4">
                    <div className="bg-red-50 p-6 rounded-xl border border-red-200">
                        <p className="text-red-800 leading-relaxed font-semibold">
                            FlyBook has a zero-tolerance policy towards the distribution, creation, or promotion of Child Sexual Abuse Material (CSAM) and any form of Child Sexual Abuse and Exploitation (CSAE).
                        </p>
                        <p className="text-red-700 mt-4 text-sm leading-relaxed">
                            We are committed to maintaining a safe environment for all our users, especially the youth. Any user involved in such activities will be immediately banned, and all relevant data will be reported to legal authorities and global organizations like NCMEC.
                        </p>
                    </div>
                </div>
            )
        },
        {
            id: 'identifying-csae',
            title: 'What is CSAE?',
            icon: <Eye className="w-6 h-6 text-blue-600" />,
            content: (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                        { title: "Grooming", desc: "Building emotional connections with children to lower their inhibitions for exploitation." },
                        { title: "CSAM", desc: "Sharing or storing images or videos depicting the sexual abuse of children." },
                        { title: "Sexual Solicitation", desc: "Requesting sexual acts or images from anyone under the age of 18." },
                        { title: "Sextortion", desc: "Threatening to share private images if a child doesn't comply with demands." }
                    ].map((item, index) => (
                        <div key={index} className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                            <h4 className="font-bold text-gray-900 mb-1">{item.title}</h4>
                            <p className="text-gray-600 text-sm">{item.desc}</p>
                        </div>
                    ))}
                </div>
            )
        },
        {
            id: 'how-to-report',
            title: 'How to Report Violations',
            icon: <MessageSquareWarning className="w-6 h-6 text-orange-600" />,
            content: (
                <div className="space-y-4">
                    <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                        <h5 className="font-bold text-orange-800 mb-2">Internal Reporting:</h5>
                        <p className="text-sm text-orange-700 mb-4">If you encounter any suspicious content or behavior on FlyBook, use our in-app reporting tools instantly:</p>
                        <ul className="list-disc list-inside text-sm text-orange-700 space-y-2">
                            <li>Click the "Report" button on any post or profile.</li>
                            <li>Select "Child Safety" or "Inappropriate Content" as the reason.</li>
                            <li>Email us directly at <strong className="underline">safety@flybook.com.bd</strong></li>
                        </ul>
                    </div>
                    <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                        <h5 className="font-bold text-indigo-800 mb-2">External Reporting:</h5>
                        <p className="text-sm text-indigo-700 mb-2">You can also report directly to global and local authorities:</p>
                        <div className="flex flex-wrap gap-3 mt-3">
                            <a href="https://report.cybertip.org/" target="_blank" rel="noreferrer" className="flex items-center px-4 py-2 bg-white rounded-full border border-indigo-300 text-sm font-semibold text-indigo-700 hover:bg-indigo-100">
                                <Globe className="w-4 h-4 mr-2" /> NCMEC Cybertip
                            </a>
                            <a href="tel:999" className="flex items-center px-4 py-2 bg-white rounded-full border border-indigo-300 text-sm font-semibold text-indigo-700 hover:bg-indigo-100">
                                <Phone className="w-4 h-4 mr-2" /> Bangladesh Police (999)
                            </a>
                        </div>
                    </div>
                </div>
            )
        },
        {
            id: 'our-commitment',
            title: 'Our Commitment to Safety',
            icon: <ShieldCheck className="w-6 h-6 text-green-600" />,
            content: (
                <div className="space-y-4 text-gray-700 text-sm leading-relaxed">
                    <p>We use a combination of AI-driven moderation and human review to detect and remove harmful content. We proactively work with law enforcement agencies globally to bring violators to justice.</p>
                    <div className="flex items-start p-4 bg-green-50 rounded-lg border border-green-200">
                        <HeartPulse className="w-5 h-5 text-green-600 mr-3 mt-1 flex-shrink-0" />
                        <p className="text-green-800 font-medium">Protecting children is a collective responsibility. Let's build a safe internet together.</p>
                    </div>
                </div>
            )
        }
    ]

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />

            {/* Header */}
            <div className="bg-gradient-to-r from-slate-900 to-red-900 text-white py-20 relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-red-600/20 backdrop-blur-lg rounded-full mb-8 shadow-xl border border-red-500/30">
                        <ShieldAlert className="w-10 h-10 text-red-500" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-extrabold mb-6">Child Safety & Protection</h1>
                    <p className="text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
                        Our commitment to combating Child Sexual Abuse and Exploitation (CSAE) on FlyBook.
                    </p>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="space-y-12">
                    {sections.map((section) => (
                        <div key={section.id} id={section.id} className="bg-white rounded-2xl shadow-md p-8 border border-gray-100 transition-all hover:shadow-lg">
                            <div className="flex items-center mb-6">
                                <div className="p-3 bg-gray-50 rounded-xl mr-4">
                                    {section.icon}
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900">{section.title}</h2>
                            </div>
                            <div>
                                {section.content}
                            </div>
                        </div>
                    ))}

                    {/* Support Resources */}
                    <div className="bg-indigo-900 rounded-3xl p-10 text-white relative overflow-hidden shadow-2xl">
                        <div className="relative z-10 text-center">
                            <LifeBuoy className="w-12 h-12 mx-auto mb-6 opacity-80" />
                            <h3 className="text-3xl font-bold mb-4">Need Help or Support?</h3>
                            <p className="text-indigo-200 mb-8 max-w-lg mx-auto">
                                If you or someone you know has been a victim of exploitation, reach out for professional help immediately.
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                                <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/20">
                                    <h4 className="font-bold mb-1">Bangladesh Helpline</h4>
                                    <p className="text-2xl font-black text-white">1098</p>
                                    <p className="text-xs text-indigo-300 mt-1">Child Help Line (Toll Free)</p>
                                </div>
                                <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/20 text-center">
                                    <h4 className="font-bold mb-1">Global Support</h4>
                                    <p className="text-2xl font-black">NCMEC</p>
                                    <p className="text-xs text-indigo-300 mt-1">Missing & Exploited Children</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <DownNav />
        </div>
    )
}

export default CSAE
