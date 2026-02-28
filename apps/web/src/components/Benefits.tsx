import { motion } from "framer-motion";

const Benefits = () => {
  return (
    <section className="py-32 px-6 bg-sage-800 text-cream-50">
      <div className="max-w-5xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          {/* Main Message */}
          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl font-light mb-8 leading-tight">
            More time with patients.
            <br />
            <span className="italic font-normal">Less time on paperwork.</span>
          </h2>

          <p className="text-xl md:text-2xl text-sage-200 mb-12 leading-relaxed font-light max-w-3xl mx-auto">
            Built by doctors, for doctors. We understand that every minute
            counts when you're running a practice. Our CRM is designed to be
            intuitive, efficient, and genuinely helpful.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="text-5xl md:text-6xl font-serif font-light mb-3">
                40%
              </div>
              <p className="text-sage-300 text-sm tracking-wide uppercase">
                Less Admin Time
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <div className="text-5xl md:text-6xl font-serif font-light mb-3">
                95%
              </div>
              <p className="text-sage-300 text-sm tracking-wide uppercase">
                Patient Satisfaction
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <div className="text-5xl md:text-6xl font-serif font-light mb-3">
                2 min
              </div>
              <p className="text-sage-300 text-sm tracking-wide uppercase">
                Average Setup Time
              </p>
            </motion.div>
          </div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="mt-16"
          >
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-10 py-4 bg-cream-50 text-sage-900 font-medium tracking-wide hover:bg-cream-100 transition-colors duration-300 shadow-xl shadow-sage-900/20"
            >
              Start Your Free Trial
            </motion.button>
            <p className="text-sage-400 text-sm mt-4">
              No credit card required · 14-day free trial
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Benefits;
