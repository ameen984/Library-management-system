const StatCard = ({ title, value, icon, color = "blue" }) => {
  const colorVariants = {
    blue: {
      bg: "bg-blue-50",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    green: {
      bg: "bg-emerald-50",
      iconBg: "bg-emerald-100",
      iconColor: "text-emerald-600",
    },
    yellow: {
      bg: "bg-amber-50",
      iconBg: "bg-amber-100",
      iconColor: "text-amber-600",
    },
    purple: {
      bg: "bg-purple-50",
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
    },
    red: {
      bg: "bg-red-50",
      iconBg: "bg-red-100",
      iconColor: "text-red-600",
    },
  };

  const variant = colorVariants[color] || colorVariants.blue;

  return (
    <div className={`rounded-2xl p-5 ${variant.bg} border border-white/50`}>
      <div className="flex items-center gap-4">
        {/* Icon */}
        <div
          className={`w-12 h-12 rounded-xl ${variant.iconBg} flex items-center justify-center ${variant.iconColor}`}
        >
          {icon}
        </div>

        {/* Content */}
        <div>
          <p className="text-gray-500 text-sm font-medium">{title}</p>
          <h2 className="text-2xl font-bold text-gray-800 mt-0.5">{value}</h2>
        </div>
      </div>
    </div>
  );
};

export default StatCard;
