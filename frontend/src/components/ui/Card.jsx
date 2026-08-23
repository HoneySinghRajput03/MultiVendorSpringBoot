import { motion } from "framer-motion";

function Card({ title, value, icon, color }) {
  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.02 }}
      className="card border-0 shadow-sm rounded-4"
    >
      <div className="card-body d-flex justify-content-between align-items-center">

        <div>
          <h6 className="text-secondary">{title}</h6>

          <h3 className="fw-bold mt-2">{value}</h3>
        </div>

        <div
          className="rounded-circle d-flex align-items-center justify-content-center"
          style={{
            width: "60px",
            height: "60px",
            background: color,
            color: "white",
          }}
        >
          {icon}
        </div>

      </div>
    </motion.div>
  );
}

export default Card;