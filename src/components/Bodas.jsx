
import Image from 'next/image';
import React, { useContext } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/router';
import { AppContext } from '@/Context/AppContext';

function Boda() {
  const { traduccion } = useContext(AppContext);
  const router = useRouter();

  const handleMasInformacion = () => {
    router.push('/bodas');
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: 'easeOut',
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: 'easeOut',
      },
    },
  };

  return (
    <motion.div
      id="Bodas"
      className="relative bg-cover bg-center h-[1100px] md:h-[750px]"
      style={{ backgroundImage: 'url(/assets/images/bodas.png)' }}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={containerVariants}
    >
      <div className="absolute inset-0 bg-black bg-opacity-40"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-10 text-white h-full">
        <div className="h-full place-content-center grid grid-cols-1 md:grid-cols-2 md:gap-12 lg:gap-12 xl:gap-24">

          {/* Sección izquierda */}
          <motion.div variants={itemVariants}>
            <h1 className="text-[40px] lg:text-[50px] leading-[45px] md:leading-[30px] md:text-4xl lg:text-5xl font-bold text-center md:text-left mb-8 md:mb-12">
              {traduccion.boda.title}
            </h1>

            <p className="text-center md:text-left text-[18px] md:text-[24px] mb-8">
              {traduccion.boda.description}
            </p>

            {/* Beneficios en móvil */}
            <motion.ul
              className="space-y-4 text-sm sm:text-base md:text-lg md:hidden"
              variants={containerVariants}
            >
              <motion.li
                className="flex flex-col md:flex-row items-center text-[18px] gap-4 text-center md:text-left"
                variants={itemVariants}
              >
                <Image
                  src="/assets/icons/clock.png"
                  width={38}
                  height={38}
                  alt="Clock"
                />
                {traduccion.boda.features[0].text}
              </motion.li>

              <motion.li
                className="flex flex-col md:flex-row items-center text-[18px] gap-4 text-center md:text-left"
                variants={itemVariants}
              >
                <Image
                  src="/assets/icons/driver.png"
                  width={38}
                  height={38}
                  alt="Driver"
                />
                {traduccion.boda.features[1].text}
              </motion.li>

              <motion.li
                className="flex flex-col md:flex-row items-center text-[18px] gap-4 text-center md:text-left"
                variants={itemVariants}
              >
                <Image
                  src="/assets/icons/bus.png"
                  width={38}
                  height={38}
                  alt="Bus"
                />
                {traduccion.boda.features[2].text}
              </motion.li>

              <motion.li
                className="flex flex-col md:flex-row items-center text-[18px] gap-4 text-center md:text-left"
                variants={itemVariants}
              >
                <Image
                  src="/assets/icons/24.png"
                  width={38}
                  height={38}
                  alt="Clock"
                />
                {traduccion.boda.features[3].text}
              </motion.li>
            </motion.ul>

            {/* Botón móvil */}
            <div className="flex justify-center md:justify-start space-x-4 mt-8 text-xl md:text-2xl">
              <motion.button
                type="button"
                className="px-10 sm:px-20 py-2 bg-white/50 hover:bg-gray-700 rounded-lg transition mt-8 md:hidden"
                onClick={handleMasInformacion}
                variants={itemVariants}
              >
                Más información
              </motion.button>
            </div>
          </motion.div>

          {/* Sección derecha: beneficios en escritorio */}
          <motion.div className="hidden md:block" variants={containerVariants}>
            <ul className="space-y-4 text-sm sm:text-base md:text-lg">
              <motion.li
                className="flex flex-col md:flex-row items-center text-[20px] gap-4 text-center md:text-left"
                variants={itemVariants}
              >
                <Image
                  src="/assets/icons/clock.png"
                  width={38}
                  height={38}
                  alt="Clock"
                />
                {traduccion.boda.features[0].text}
              </motion.li>

              <motion.li
                className="flex flex-col md:flex-row items-center text-[20px] gap-4 text-center md:text-left"
                variants={itemVariants}
              >
                <Image
                  src="/assets/icons/driver.png"
                  width={38}
                  height={38}
                  alt="Driver"
                />
                {traduccion.boda.features[1].text}
              </motion.li>

              <motion.li
                className="flex flex-col md:flex-row items-center text-[20px] gap-4 text-center md:text-left"
                variants={itemVariants}
              >
                <Image
                  src="/assets/icons/bus.png"
                  width={38}
                  height={38}
                  alt="Bus"
                />
                {traduccion.boda.features[2].text}
              </motion.li>

              <motion.li
                className="flex flex-col md:flex-row items-center text-[20px] gap-4 text-center md:text-left"
                variants={itemVariants}
              >
                <Image
                  src="/assets/icons/24.png"
                  width={38}
                  height={38}
                  alt="Clock"
                />
                {traduccion.boda.features[3].text}
              </motion.li>
            </ul>

            {/* Botón escritorio */}
            <motion.button
              type="button"
              className="w-full px-10 py-2 bg-white/50 hover:bg-gray-700 rounded-lg transition mt-8"
              onClick={handleMasInformacion}
              variants={itemVariants}
            >
              Más información
            </motion.button>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

export default Boda;
