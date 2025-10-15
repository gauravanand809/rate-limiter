import { motion, AnimatePresence } from 'framer-motion';

const AlertBanner = ({ alerts }) => {
  return (
    <AnimatePresence>
      {alerts.length > 0 && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="fixed top-4 right-4 z-50 space-y-2"
        >
          {alerts.map((alert, index) => (
            <motion.div
              key={index}
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 100, opacity: 0 }}
              className={`p-4 rounded-lg shadow-lg ${
                alert.type === 'warning' ? 'bg-yellow-600' : 'bg-red-600'
              }`}
            >
              <p className="text-white font-medium">{alert.message}</p>
              <p className="text-sm text-white/80">{alert.key}</p>
            </motion.div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AlertBanner;