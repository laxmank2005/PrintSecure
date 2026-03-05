import { IndianRupee, Info } from 'lucide-react';
import { calculatePrintCost, getPricingBreakdown } from '../utils/pricing';

export default function PricingDisplay({ pages, settings, showBreakdown = false }) {
    const total = calculatePrintCost(pages, settings);
    const breakdown = showBreakdown ? getPricingBreakdown(pages, settings) : null;

    return (
        <div className="bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border border-emerald-500/20 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
                    <IndianRupee className="w-4 h-4" />
                    Estimated Cost
                </div>
                <div className="text-2xl font-bold text-slate-900 flex items-center">
                    ₹{total}
                </div>
            </div>
            
            {showBreakdown && breakdown && (
                <div className="mt-3 pt-3 border-t border-emerald-500/20 space-y-1 text-xs">
                    <div className="flex justify-between text-slate-600">
                        <span>{breakdown.totalPages} pages × ₹{breakdown.pricePerPage}</span>
                        <span>₹{breakdown.subtotal}</span>
                    </div>
                    {breakdown.minimumCharge > 0 && (
                        <div className="flex justify-between text-blue-600">
                            <span>Minimum charge</span>
                            <span>+₹{breakdown.minimumCharge}</span>
                        </div>
                    )}
                </div>
            )}
            
            <div className="mt-2 flex items-start gap-1.5 text-xs text-slate-600">
                <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
                <span>Final price may vary. Pay at shop after printing.</span>
            </div>
        </div>
    );
}
