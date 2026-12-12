import { useState } from "react";
import { BookOpen } from "lucide-react";

export default function CourseCover({ src, title }: { src: string; title: string }) {
    const [failedUrl, setFailedUrl] = useState<string | null>(null);

    return (
        <div className="relative aspect-[16/9] overflow-hidden border-b border-slate-700/70 bg-slate-800">
            {src && failedUrl !== src ? (
                <img src={src} alt={title} loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
                    onError={() => setFailedUrl(src)} />
            ) : (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-blue-300">
                    <BookOpen size={36} strokeWidth={1.5} aria-hidden="true" />
                    <span className="text-xs font-semibold tracking-widest">IC LEARNING</span>
                    <span className="sr-only">Curso sem imagem de capa disponível</span>
                </div>
            )}
        </div>
    );
}
