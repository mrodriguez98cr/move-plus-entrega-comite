// src/components/TipoAprendizajeCard.tsx
interface TipoAprendizajeProps {
  titulo: string;
  descripcion: string;
  imagen: string;
}

export default function TipoAprendizajeCard({ titulo, descripcion, imagen }: TipoAprendizajeProps) {
  return (
    <article className="h-[390px] sm:h-[420px] lg:h-[450px] bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col">
      <div className="relative h-48 sm:h-56 lg:h-60 bg-slate-100 overflow-hidden flex-shrink-0">
        <img
          src={imagen}
          alt={titulo}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 to-transparent" />
      </div>

      <div className="p-4 sm:p-5 lg:p-6 text-center flex flex-col flex-grow min-h-0">
        <h3
          className="text-base sm:text-lg lg:text-xl font-bold text-[#081e48] leading-snug min-h-[3.25rem] sm:min-h-[3.5rem] flex-shrink-0"
          style={{ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, overflow: 'hidden' }}
        >
          {titulo}
        </h3>
        <div className="mt-2 flex-grow min-h-0 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100">
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
            {descripcion}
          </p>
        </div>
        <span className="pt-3 text-xs sm:text-sm font-semibold text-[#AA0000] flex-shrink-0">
          Ver contenido completo →
        </span>
      </div>
    </article>
  );
}
