import React, { useState } from 'react';
import { Trash2, AlertTriangle, ShieldCheck, Mail, Info, ArrowRight, UserX, Database, History } from 'lucide-react';
import Navbar from '../../Components/Navbar/Navbar';
import DownNav from '../../Components/DownNav/DownNav';

const DeleteAccount = () => {
    const [activeTab, setActiveTab] = useState('process');

    const sections = [
        {
            id: 'consequences',
            title: 'What happens when you delete your account?',
            icon: <AlertTriangle className="w-6 h-6 text-amber-500" />,
            content: (
                <div className="space-y-4">
                    <p className="text-gray-700 leading-relaxed">
                        Deleting your account is a permanent action. Once processed, you will lose access to all your data associated with Flybook.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-start p-4 bg-red-50 rounded-lg border border-red-100">
                            <UserX className="w-5 h-5 text-red-500 mr-3 mt-1 flex-shrink-0" />
                            <div>
                                <h4 className="font-semibold text-red-800">Profile & Identity</h4>
                                <p className="text-red-700 text-sm">Your profile, username, and identity will be permanently removed from our active directory.</p>
                            </div>
                        </div>
                        <div className="flex items-start p-4 bg-red-50 rounded-lg border border-red-100">
                            <Database className="w-5 h-5 text-red-500 mr-3 mt-1 flex-shrink-0" />
                            <div>
                                <h4 className="font-semibold text-red-800">Content & Data</h4>
                                <p className="text-red-700 text-sm">All your posts, opinions, messages, and uploaded documents will be deleted.</p>
                            </div>
                        </div>
                        <div className="flex items-start p-4 bg-red-50 rounded-lg border border-red-100">
                            <History className="w-5 h-5 text-red-500 mr-3 mt-1 flex-shrink-0" />
                            <div>
                                <h4 className="font-semibold text-red-800">Library & Progress</h4>
                                <p className="text-red-700 text-sm">Your book library, learning progress, and earn coins will be forfeited and cannot be recovered.</p>
                            </div>
                        </div>
                        <div className="flex items-start p-4 bg-red-50 rounded-lg border border-red-100">
                            <ShieldCheck className="w-5 h-5 text-red-500 mr-3 mt-1 flex-shrink-0" />
                            <div>
                                <h4 className="font-semibold text-red-800">Subscription & Privacy</h4>
                                <p className="text-red-700 text-sm">Any active subscriptions will be cancelled, and your personal data will be erased according to our privacy policy.</p>
                            </div>
                        </div>
                    </div>
                </div>
            )
        },
        {
            id: 'process',
            title: 'How to Delete Your Account',
            icon: <Info className="w-6 h-6 text-blue-500" />,
            content: (
                <div className="space-y-8">
                    <div className="relative">
                        <div className="absolute left-4 top-0 bottom-0 w-1 bg-blue-100 hidden md:block"></div>
                        <div className="space-y-8">
                            {/* Step 1 */}
                            <div className="relative flex items-start md:ml-10">
                                <div className="absolute -left-10 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold hidden md:flex">1</div>
                                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm w-full">
                                    <h4 className="font-bold text-gray-900 mb-2">Step 1: Open Flybook Mobile App</h4>
                                    <p className="text-gray-600 italic mb-3"> (The easiest way to delete your account is through our mobile application.)</p>
                                    <p className="text-gray-700">Go to your <strong>Profile Tab</strong> on the bottom right corner of the screen.</p>
                                </div>
                            </div>

                            {/* Step 2 */}
                            <div className="relative flex items-start md:ml-10">
                                <div className="absolute -left-10 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold hidden md:flex">2</div>
                                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm w-full">
                                    <h4 className="font-bold text-gray-900 mb-2">Step 2: Access Settings</h4>
                                    <p className="text-gray-700">Tap on the <strong>Settings (Gear Icon)</strong> or <strong>Edit Profile</strong> button to enter your account management area.</p>
                                </div>
                            </div>

                            {/* Step 3 */}
                            <div className="relative flex items-start md:ml-10">
                                <div className="absolute -left-10 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold hidden md:flex">3</div>
                                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm w-full">
                                    <h4 className="font-bold text-gray-900 mb-2">Step 3: Account Controls</h4>
                                    <p className="text-gray-700">Scroll down to the bottom of the settings menu and look for <strong>"Account Settings"</strong> or <strong>"Security"</strong> section.</p>
                                </div>
                            </div>

                            {/* Step 4 */}
                            <div className="relative flex items-start md:ml-10 text-red-600">
                                <div className="absolute -left-10 w-8 h-8 bg-red-600 rounded-full flex items-center justify-center text-white font-bold hidden md:flex">4</div>
                                <div className="bg-red-50 p-6 rounded-xl border border-red-200 shadow-sm w-full">
                                    <h4 className="font-bold mb-2">Step 4: Request Deletion</h4>
                                    <p className="text-red-800">Select the <strong>"Delete Account"</strong> option. You may be asked to provide a reason for leaving and your password to confirm identity.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )
        },
        {
            id: 'support',
            title: 'Request Deletion via Support',
            icon: <Mail className="w-6 h-6 text-purple-500" />,
            content: (
                <div className="bg-purple-50 p-8 rounded-2xl border border-purple-200 text-center">
                    <p className="text-purple-900 mb-6 max-w-2xl mx-auto">
                        If you are unable to access the mobile app, you can also request account deletion by contacting our support team directly.
                    </p>
                    <div className="inline-flex items-center justify-center space-x-2 bg-white px-6 py-3 rounded-full border border-purple-300 shadow-md">
                        <Mail className="w-5 h-5 text-purple-600" />
                        <span className="font-bold text-purple-800">support@flybook.com.bd</span>
                    </div>
                    <p className="text-purple-700 text-sm mt-6">
                        Please include your <strong>registered email address</strong> and <strong>phone number</strong> in your request. Processing via email may take up to 7-14 business days.
                    </p>
                </div>
            )
        }
    ];

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />

            {/* Hero Header */}
            <div className="bg-gradient-to-br from-gray-900 via-blue-900 to-slate-900 text-white py-24 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -mr-48 -mt-48"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-red-500/10 rounded-full blur-3xl -ml-48 -mb-48"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-red-500/20 backdrop-blur-md rounded-2xl mb-8 border border-red-500/30">
                        <Trash2 className="w-8 h-8 text-red-500" />
                    </div>
                    <h1 className="text-4xl md:text-6xl font-extrabold mb-6 tracking-tight">Account Deletion</h1>
                    <p className="text-xl md:text-2xl text-slate-300 max-w-3xl mx-auto">
                        Guidelines and process for permanently removing your Flybook account
                    </p>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 mb-24 relative z-10">
                <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
                    <div className="p-8 md:p-12">
                        {/* Intro Box */}
                        <div className="flex items-center p-6 bg-blue-50 rounded-2xl border border-blue-100 mb-12">
                            <Info className="w-12 h-12 text-blue-600 mr-5 flex-shrink-0" />
                            <p className="text-blue-900 text-lg">
                                We're sorry to see you go. At Flybook, we respect your right to manage your data.
                                Please review the following information carefully before proceeding with account deletion.
                            </p>
                        </div>

                        {/* Sections Mapping */}
                        <div className="space-y-16">
                            {sections.map((section) => (
                                <section key={section.id} id={section.id}>
                                    <div className="flex items-center mb-8">
                                        <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mr-4">
                                            {section.icon}
                                        </div>
                                        <h2 className="text-2xl md:text-3xl font-bold text-gray-900">{section.title}</h2>
                                    </div>
                                    <div className="ml-0 md:ml-16">
                                        {section.content}
                                    </div>
                                </section>
                            ))}
                        </div>

                        {/* Help Desk Footer */}
                        <div className="mt-20 pt-16 border-t border-gray-100">
                            <div className="bg-slate-900 rounded-3xl p-10 text-center relative overflow-hidden">
                                <div className="relative z-10">
                                    <h3 className="text-2xl font-bold text-white mb-4">Still need assistance?</h3>
                                    <p className="text-slate-400 mb-8 max-w-lg mx-auto">
                                        Our support team is here to help you with any technical issues regarding your account.
                                    </p>
                                    <button
                                        onClick={() => window.location.href = '/contact-us'}
                                        className="inline-flex items-center px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all shadow-lg hover:shadow-blue-500/20 group"
                                    >
                                        Contact Support
                                        <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <DownNav />
        </div>
    );
};

export default DeleteAccount;
