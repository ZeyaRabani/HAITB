import Link from "next/link";
import { Bot } from "lucide-react";
import ConnectButton from "./ConnectButton";

export default function Navbar() {
    return (
        <nav className="w-full border-b border-gray-800 bg-gray-950/50 backdrop-blur-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2 text-xl font-bold text-white">
                    <div className="p-2 bg-blue-600 rounded-lg">
                        <Bot size={24} className="text-white" />
                    </div>
                    HAITB
                </Link>

                {/* Navigation */}
                <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
                    <Link href="/" className="hover:text-white transition-colors">Preferences</Link>
                    <Link href="/dashboard" className="hover:text-white transition-colors">Strategy Dashboard</Link>
                    <Link href="#" className="hover:text-white transition-colors">Documentation</Link>
                </div>

                {/* Connect Button */}
                <ConnectButton />
            </div>
        </nav>
    );
}