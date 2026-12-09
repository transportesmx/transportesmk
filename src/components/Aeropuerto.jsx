
{/* LADO DERECHO: texto y elementos alineados con GDL */}
<motion.div
  variants={itemVariants}
  className="flex h-full flex-col lg:pl-10"
>
  {/* Texto superior */}
  <div>
    <h3 className="mb-5 text-3xl font-semibold leading-tight text-white drop-shadow-lg sm:text-4xl">
      {contenido.cityTitle}
    </h3>

    <div className="mb-6 h-1 w-16 rounded-full bg-white/80" />

    <p className="max-w-lg text-base leading-8 text-white drop-shadow-md sm:text-lg">
      {contenido.cityDescription}
    </p>
  </div>

  {/* Frase alineada hacia la parte inferior */}
  <div className="mt-auto pt-8">
    <p className="mb-6 text-xs leading-6 text-white drop-shadow-md sm:text-sm">
      {contenido.note}
    </p>

    {/* Botón al final */}
    <Link
      href="/reservar"
      className="inline-flex items-center justify-center rounded-full bg-white px-9 py-4 text-base font-bold text-gray-900 shadow-xl transition duration-300 hover:-translate-y-1 hover:bg-gray-100"
    >
      {contenido.button}
      <span className="ml-3 text-xl" aria-hidden="true">
        →
      </span>
    </Link>
  </div>
</motion.div>
