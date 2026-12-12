import { Megaphone, Phone } from "lucide-react";

interface AnnouncementBarProps {
  enabled: boolean;
  text: string;
  phone: string;
}

export function AnnouncementBar({ enabled, text, phone }: AnnouncementBarProps) {
  if (!enabled || !text) return null;

  return (
    <div className="bg-brand-charcoal text-white">
      <div className="container-page flex flex-wrap items-center justify-between gap-2 py-2 text-xs sm:text-sm">
        <div className="flex items-center gap-2 text-orange-100">
          <Megaphone className="h-3.5 w-3.5 shrink-0 text-orange-400" aria-hidden="true" />
          <span className="font-medium">{text}</span>
        </div>
        <a
          href={`tel:${phone}`}
          className="inline-flex items-center gap-1.5 font-semibold text-orange-300 transition hover:text-orange-200"
        >
          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Helpline: {phone}</span>
        </a>
      </div>
    </div>
  );
}
