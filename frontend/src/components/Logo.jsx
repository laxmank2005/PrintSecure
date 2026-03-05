import logoImg from '../assets/ChatGPT Image Mar 2, 2026, 10_08_03 PM.png';

export default function Logo({ size = 'md', showText = true, className = '' }) {
    const sizes = {
        sm: 'w-10 h-10',
        md: 'w-14 h-14',
        lg: 'w-16 h-16',
        xl: 'w-20 h-20'
    };

    const textSizes = {
        sm: 'text-sm',
        md: 'text-base',
        lg: 'text-lg',
        xl: 'text-xl'
    };

    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <img 
                src={logoImg} 
                alt="PrintSecurely Logo" 
                className={`${sizes[size]} object-contain`}
            />
            {showText && (
                <span className={`text-slate-900 font-bold ${textSizes[size]}`}>PrintSecure</span>
            )}
        </div>
    );
}
