import { motion } from 'framer-motion';

export function DestinationCard({ title, subtitle, image }: { title: string; subtitle: string; image: string }) {
  return (
    <motion.article
      whileHover={{ scale: 1.03 }}
      className="group relative overflow-hidden rounded-2xl shadow-md"
    >
      <img src={image} alt={`${title} - ${subtitle}`} className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
      <div className="absolute bottom-4 left-4 right-4 z-10 text-white">
        <div className="text-sm font-medium opacity-90">{subtitle}</div>
        <h3 className="mt-1 text-lg font-semibold">{title}</h3>
      </div>
    </motion.article>
  );
}
