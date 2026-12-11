export function Cinta() {
  const phrase = 'SOFTWARE / AUTOMATIZACIÓN / DISEÑO / IA APLICADA / INTEGRACIONES / ';
  // Repeat enough times for seamless continuous looping across screens
  const repeatedText = `${phrase}${phrase}${phrase}${phrase}`;

  return (
    <div
      aria-label="Especialidades PRISMA"
      className="w-full bg-[#F5F5F7] py-7 border-y border-[#E8E8ED] overflow-hidden select-none ticker-container cursor-default"
    >
      <div className="animate-ticker flex whitespace-nowrap">
        <span className="text-[40px] md:text-[64px] font-bold tracking-tight text-outline-gray mr-4">
          {repeatedText}
        </span>
        <span
          aria-hidden="true"
          className="text-[40px] md:text-[64px] font-bold tracking-tight text-outline-gray mr-4"
        >
          {repeatedText}
        </span>
      </div>
    </div>
  );
}
