import Link from 'next/link';
import { cn } from '@/lib/utils';

interface SectionHeaderProps {
  id?: string;
  title: string;
  href?: string;
  linkText?: string;
  className?: string;
}

export function SectionHeader({ id, title, href, linkText, className }: SectionHeaderProps) {
  return (
    <div className={cn('flex items-center justify-between mb-4', className)}>
      <h2 id={id} className="text-lg font-bold text-white">
        {title}
      </h2>
      {href && linkText && (
        <Link
          href={href}
          className="text-sm text-gray-400 hover:text-white transition-colors flex items-center gap-1"
        >
          {linkText}
          <span className="text-xs">→</span>
        </Link>
      )}
    </div>
  );
}
